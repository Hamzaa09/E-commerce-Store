import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { axiosInstance } from "../../utilities/axios.instance";
import { addOrderThunk } from "../../store/orders/order.thunk";

const SuccessPage = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const hasFetched = useRef(false);

  const [status, setStatus] = useState("processing"); // "processing" | "success" | "error"
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setErrorMessage("Invalid payment session.");
      return;
    }

    // Prevent duplicate order creation across refreshes in the same browser
    const storageKey = `processed_session_${sessionId}`;
    if (hasFetched.current || localStorage.getItem(storageKey)) {
      setStatus("success");
      return;
    }
    hasFetched.current = true;

    const processOrder = async () => {
      try {
        const request = await axiosInstance.get(`stripe/session/${sessionId}`);
        const session = request.data.session;

        if (session.payment_status !== "paid") {
          setStatus("error");
          setErrorMessage("Payment has not been completed.");
          return;
        }

        const metadata = session.metadata;
        const parsedOrders = JSON.parse(metadata.orders || "[]");
        const parsedQuantity = JSON.parse(metadata.quantity || "{}");

        const products = [];
        parsedOrders.forEach((productId) => {
          if (!products.some((item) => item.product === productId)) {
            products.push({
              product: productId,
              quantity: Number(parsedQuantity[productId]) || 1,
            });
          }
        });

        if (products.length > 0) {
          const result = await dispatch(
            addOrderThunk({ products, stripeSessionId: sessionId })
          ).unwrap();

          if (result?.success !== false) {
            localStorage.setItem(storageKey, "true");
          }
        }

        setStatus("success");
      } catch (error) {
        console.error("Order creation failed:", error);
        setStatus("error");
        setErrorMessage(
          error?.message || "Could not confirm your order. Please contact support."
        );
      }
    };

    processOrder();
  }, [sessionId, dispatch]);

  return (
    <div className="bg-gray-100 h-screen flex items-center justify-center px-4">
      <div className="bg-white p-6 md:mx-auto rounded-lg shadow-md max-w-md w-full text-center">
        {status === "processing" && (
          <>
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto my-6"></div>
            <h3 className="md:text-2xl text-base text-gray-900 font-semibold">
              Confirming Your Order...
            </h3>
            <p className="text-gray-600 my-2">
              Please wait while we verify your payment.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <svg
              viewBox="0 0 24 24"
              className="text-green-600 w-16 h-16 mx-auto my-6"
            >
              <path
                fill="currentColor"
                d="M12,0A12,12,0,1,0,24,12,12.014,12.014,0,0,0,12,0Zm6.927,8.2-6.845,9.289a1.011,1.011,0,0,1-1.43.188L5.764,13.769a1,1,0,1,1,1.25-1.562l4.076,3.261,6.227-8.451A1,1,0,1,1,18.927,8.2Z"
              ></path>
            </svg>
            <h3 className="md:text-2xl text-base text-gray-900 font-semibold">
              Payment Done!
            </h3>
            <p className="text-gray-600 my-2">
              Thank you for completing your secure online payment.
            </p>
            <p className="text-gray-600">Have a great day!</p>
            <div className="py-8">
              <Link
                to="/user"
                className="px-12 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded"
              >
                VIEW ORDERS
              </Link>
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <h3 className="md:text-2xl text-base text-red-600 font-semibold mt-4">
              Something Went Wrong
            </h3>
            <p className="text-gray-600 my-3">{errorMessage}</p>
            <div className="py-6">
              <Link
                to="/"
                className="px-10 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 rounded"
              >
                BACK TO HOME
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SuccessPage;
