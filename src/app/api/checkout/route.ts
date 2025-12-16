import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST - Tạo order và xử lý thanh toán
export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { paymentMethod } = await request.json();

    // Lấy giỏ hàng
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // Tính tổng tiền
    const total = cart.items.reduce((sum, item) => {
      return sum + (item.course.discountPrice || item.course.price);
    }, 0);

    // Tạo order number
    const orderNumber = `ORD-${Date.now()}-${userId.slice(0, 8).toUpperCase()}`;
    
    // Tạo order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId,
        total,
        status: 'PENDING',
        paymentMethod: paymentMethod || 'cash',
        items: {
          create: cart.items.map((item) => ({
            courseId: item.courseId,
            price: item.course.discountPrice || item.course.price,
          })),
        },
      },
      include: {
        items: {
          include: {
            course: {
              select: {
                id: true,
                title: true,
                thumbnail: true,
              },
            },
          },
        },
      },
    });

    // TODO: Integrate với payment gateway (VNPay, Stripe, etc.)
    // const paymentUrl = await generatePaymentUrl(order);

    return NextResponse.json({
      success: true,
      data: {
        order,
        // paymentUrl, // Nếu có payment gateway
      },
      message: 'Order created successfully',
    });
  } catch (error) {
    console.error('Error creating checkout:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create checkout' },
      { status: 500 }
    );
  }
}

// app/api/checkout/confirm/route.ts - Xác nhận thanh toán
export async function PUT(request: NextRequest) {
  try {
    const { orderId, paymentId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    // Cập nhật order status
    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'COMPLETED',
        paymentId: paymentId || null,
      },
      include: {
        items: true,
      },
    });

    // Tạo enrollments cho tất cả courses trong order
    await Promise.all(
      order.items.map((item) =>
        prisma.enrollment.create({
          data: {
            userId: order.userId,
            courseId: item.courseId,
          },
        })
      )
    );

    // Xóa cart
    await prisma.cartItem.deleteMany({
      where: {
        cart: {
          userId: order.userId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: order,
      message: 'Payment confirmed successfully',
    });
  } catch (error) {
    console.error('Error confirming payment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to confirm payment' },
      { status: 500 }
    );
  }
}