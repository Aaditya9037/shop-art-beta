import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ordersFilePath = path.join(process.cwd(), 'data', 'orders.json');

function readOrders() {
  const data = fs.readFileSync(ordersFilePath, 'utf-8');
  return JSON.parse(data);
}

function writeOrders(orders: any) {
  fs.writeFileSync(ordersFilePath, JSON.stringify(orders, null, 2));
}

export async function POST(req: Request) {
  try {
    const newOrder = { ...await req.json(), id: Date.now(), delivered: false, rejected: false };
    const orders = readOrders();
    orders.push(newOrder);
    writeOrders(orders);
    return NextResponse.json({ message: 'Order created successfully' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Error creating order', error }, { status: 500 });
  }
}

export async function GET() {
  try {
    const orders = readOrders();
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ message: 'Error fetching orders', error }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, delivered, rejected } = await req.json();
    const orders = readOrders();
    const orderIndex = orders.findIndex((order: any) => order.id === id);

    if (orderIndex === -1) {
      return NextResponse.json({ message: 'Order not found' }, { status: 404 });
    }

    if (delivered !== undefined) {
      orders[orderIndex].delivered = delivered;
    }
    if (rejected !== undefined) {
      orders[orderIndex].rejected = rejected;
    }
    writeOrders(orders);

    return NextResponse.json({ message: 'Order updated successfully' });
  } catch (error) {
    return NextResponse.json({ message: 'Error updating order', error }, { status: 500 });
  }
}
