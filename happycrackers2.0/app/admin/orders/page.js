"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { IoMdClose } from "react-icons/io";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { adminApi, getApiError } from "@/lib/api";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const getOrders = async () => {
    setIsLoading(true);
    setMessage("");
    try {
      const res = await adminApi.get("/orders");
      setOrders(res.data);
    } catch (error) {
      setMessage(getApiError(error, "Unable to load orders"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await adminApi.patch(`/orders/${orderId}/status`, { status });
      await getOrders();
    } catch (error) {
      setMessage(getApiError(error, "Unable to update order"));
    }
  };

  const deleteOrder = async (orderId) => {
    try {
      await adminApi.delete(`/orders/${orderId}`);
      await getOrders();
    } catch (error) {
      setMessage(getApiError(error, "Unable to delete order"));
    }
  };

  return (
    <div className="w-full relative">
      {activeOrder && (
        <div className="w-screen h-screen fixed left-0 top-0 z-40 flex justify-center items-center bg-black/40">
          <div className="w-full h-full max-w-3xl lg:max-h-[80%] border border-black bg-white p-4 relative overflow-auto">
            <button
              className="w-8 h-8 bg-white border border-black rounded-full flex justify-center items-center absolute right-4 top-4 hover:bg-gray-200"
              onClick={() => setActiveOrder(null)}
              aria-label="Close order details"
            >
              <IoMdClose />
            </button>

            <h2 className="text-black text-xl mb-4">Order content</h2>
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>No</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>MRP</TableHead>
                  <TableHead>Sale price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeOrder.map((product, index) => (
                  <React.Fragment key={`${product.productId}-${index}`}>
                    <TableRow>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>
                        <Link href={`/store/products/${product.productId}`}>
                          {product.productName}
                        </Link>
                      </TableCell>
                      <TableCell>{product.quantity}</TableCell>
                      <TableCell>₹{product.productPrice}</TableCell>
                      <TableCell>₹{product.productCost}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Content</TableHead>
                              <TableHead>Quantity</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {(product.productContent || []).map((item, itemIndex) => (
                              <TableRow key={`${item.item}-${itemIndex}`}>
                                <TableCell>{item.item}</TableCell>
                                <TableCell>{item.quantity}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <div className="w-full min-h-screen max-w-7xl mx-auto px-4 py-8 flex flex-col relative">
        <div className="flex justify-between items-center py-4">
          <h1 className="text-2xl">Orders</h1>
          <Link className="underline text-sm" href="/admin">
            Admin home
          </Link>
        </div>

        {message && (
          <p className="border border-black p-3 text-sm mb-4">
            {message.includes("Authentication") ? (
              <Link className="underline" href="/admin">
                Login required. Go to admin login.
              </Link>
            ) : (
              message
            )}
          </p>
        )}

        {isLoading ? (
          <p>Loading orders...</p>
        ) : (
          <Table className="w-full">
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order, index) => {
                const status = order.orderDetails.status || (
                  order.orderDetails.orderStatus?.closed ? "closed" : "pending"
                );

                return (
                  <TableRow key={order._id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      {new Date(order.createdAt || order.orderDetails.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>{order.userDetails.userName}</TableCell>
                    <TableCell>{order.userDetails.phoneNumber}</TableCell>
                    <TableCell>₹{order.orderDetails.orderTotal}</TableCell>
                    <TableCell>
                      <button
                        className={`px-4 py-1 rounded-lg hover:cursor-pointer ${
                          status === "pending" ? "bg-green-500" : "bg-red-500"
                        }`}
                        onClick={() =>
                          updateStatus(order._id, status === "pending" ? "closed" : "pending")
                        }
                      >
                        {status}
                      </button>
                    </TableCell>
                    <TableCell className="flex gap-3">
                      <button
                        className="underline text-blue-500"
                        onClick={() => setActiveOrder(order.orderDetails.orderContent)}
                      >
                        View
                      </button>
                      <button
                        className="underline text-red-600"
                        onClick={() => deleteOrder(order._id)}
                      >
                        Delete
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
