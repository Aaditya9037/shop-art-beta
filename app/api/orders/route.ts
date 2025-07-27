import { NextResponse } from 'next/server';
import { createOrder, getOrders, updateOrder } from '../../../lib/orders';

export async function POST(req: Request) {
  try {
    const newOrder = await req.json();
    const order = await createOrder(newOrder);
    return NextResponse.json({ message: 'Order created successfully', order }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Error creating order', error }, { status: 500 });
  }
}

export async function GET() {
  try {
    const orders = await getOrders();
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ message: 'Error fetching orders', error }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, delivered, rejected } = await req.json();
    const order = await updateOrder(id, { delivered, rejected });
    if (!order) {
      return NextResponse.json({ message: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Order updated successfully', order });
  } catch (error) {
    return NextResponse.json({ message: 'Error updating order', error }, { status: 500 });
  }
}
