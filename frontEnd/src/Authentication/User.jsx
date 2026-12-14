import Navbar from "../Pages/Landing/Components/Navbar";
import TagLine from "../Pages/Landing/Components/TagLine";
import Footer from "../Pages/Landing/Components/Footer";
import ScrollToTopButton from "../Pages/Landing/Components/ScrollToTopButton";
import NewsLetter from "../Pages/Landing/Components/NewsLetter";
import { useEffect } from "react";
import { MdEdit } from "react-icons/md";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import {
  getUserThunk,
  logoutUserThunk,
  updateUserThunk,
} from "../../store/users/user.thunk";
import toast from "react-hot-toast";
import BreadCrum from "../Pages/Landing/Components/BreadCrum";
import { getAllOrdersThunk } from "../../store/orders/order.thunk";
import { Link } from "react-router-dom";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";


const User = () => {
  const { userProfile, screenLoading } = useSelector(
    (state) => state.userSlice
  );
  const { allOrdersData, allOrders } = useSelector((state) => state.orderSlice);
  const [updateForm, setUpdateForm] = useState(true);
  const dispatch = useDispatch();
  const [expandedOrders, setExpandedOrders] = useState({});


  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm();

  useEffect(() => {
    dispatch(getUserThunk());
    dispatch(getAllOrdersThunk());
  }, []);

  useEffect(() => { }, [allOrders, userProfile]);

  useEffect(() => {
    if (userProfile) {
      reset({
        userName: userProfile?.userName || "N/A",
        country: userProfile?.country || "N/A",
        email: userProfile?.email || "N/A",
        number: userProfile?.number || "N/A",
        address: userProfile?.address || "N/A",
      });
    }
  }, [userProfile, reset]);

  const onSubmit = async (data) => {
    const response = await dispatch(updateUserThunk(data));

    if (!response?.payload?.success) {
      toast.error(response?.payload || "Process failed!");
      return;
    }

    setUpdateForm(() => setUpdateForm(true));
    toast.success("User Updated!");
  };

  const handleLogout = async () => {
    const response = await dispatch(logoutUserThunk());
    if (!response?.payload?.success) {
      return toast.error(response?.payload || "Something went wrong");
    }

    toast.success("Logout Successfull!");
  };

  return (
    <>
      <ScrollToTopButton />
      <TagLine />
      <Navbar value="user" />

      <BreadCrum />

      {/* User  */}
      {/* heading  */}
      <div className="mainHeading flex justify-around items-center mb-10 tracking-wide px-5 mt-5 md:px-10 lg:mt-10 2xl:w-[1500px] 2xl:mx-auto">
        <div className="w-[80%] flex flex-col justify-start items-start">
          <h1 className="py-3 text-center text-2xl md:text-4xl font-bold">
            Account Details:
          </h1>
          <span className="bg-Red text-center w-[70px] bigSm:w-[150px] lg:w-[7%] h-[3px] sm:h-1"></span>
        </div>
        <div className="w-[20%] flex sm:justify-end justify-center text-4xl transition-all duration-300 ease-in-out hover:cursor-pointer">
          <div className="tooltip" data-tip="Edit Profile">
            <MdEdit
              onClick={() => setUpdateForm(!updateForm)}
              className="hover:bg-WhiteLight p-2 rounded-full"
              aria-label="edit"
            />
          </div>
        </div>
      </div>

      {/* details  */}
      <form
        method="POST"
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col justify-start items-start mb-10 tracking-wide px-5 mt-5 md:px-10 lg:mt-10 2xl:w-[1500px] 2xl:mx-auto "
      >
        <div
          className="w-full bg-WhiteLight px-3 md:px-5 py-3 [&>div]:justify-between [&>div]:items-start [&>div]:text-lg [&>div]:lg:text-xl [&>div>h2]:font-semibold [&>div>h2]:max-w-[50%] [&>div>p]:max-w-[50%] [&>div>p]:text-right flex flex-col gap-2 lg:gap-4"
          onClick={() => setUpdateForm(() => setUpdateForm(false))}
        >
          {/* name */}
          <div className="flex gap-2">
            <h2>Name:</h2>
            <div className="flex flex-col">
              <input
                type="text"
                {...register("userName", {
                  validate: (value) =>
                    value === "" ||
                    value.length >= 2 ||
                    "Name must be at least 2 characters",
                })}
                className="outline-0 text-right hover:cursor-text w-full"
                id="name"
                disabled={updateForm}
              />
              <span className="text-sm md:text-base text-Red text-right">
                {errors?.userName?.message}
              </span>
            </div>
          </div>
          {/* email  */}
          <div className={`${!updateForm ? "hidden" : "flex"}`}>
            <h2>Email:</h2>
            <div className="text-end">{userProfile?.email}</div>
          </div>
          {/* country name */}
          <div className="flex gap-2">
            <h2>Country:</h2>
            <div className="flex flex-col">
              <input
                type="text"
                {...register("country", {
                  validate: (value) =>
                    value === "" ||
                    value.length >= 2 ||
                    "Invalid Country Name!",
                })}
                className="outline-0 text-right hover:cursor-text w-full"
                id="country"
                disabled={updateForm}
              />
              <span className="text-sm md:text-base text-Red text-right">
                {errors?.country?.message}
              </span>
            </div>
          </div>
          {/* number */}
          <div className="flex gap-2">
            <h2>Contact Number:</h2>
            <div className="flex flex-col">
              <input
                type="text"
                {...register("number", {
                  validate: (value) => {
                    value === "" ||
                      /^[0-9]{11}$/.test(value) ||
                      "Number must be exactly 11 digits!";
                  },
                })}
                className="outline-0 text-right hover:cursor-text w-full"
                disabled={updateForm}
              />
              <span className="text-sm md:text-base text-Red text-right">
                {errors?.number?.message}
              </span>
            </div>
          </div>
          {/* address  */}
          <div className="flex gap-2">
            <h2>Address:</h2>
            <div className="flex flex-col">
              <input
                type="text"
                {...register("address", {
                  validate: (value) =>
                    value === "" || value.length >= 2 || "Invalid Address!",
                })}
                className="outline-0 text-right hover:cursor-text w-full"
                disabled={updateForm}
              />
              <span className="text-sm md:text-base text-Red text-right">
                {errors?.address?.message}
              </span>
            </div>
          </div>
        </div>

        {/* buttons  */}

        {/* cancel & save  */}
        <div
          className={`${updateForm ? "h-0 opacity-0" : "h-fit opacity-100"
            } w-full flex gap-2 py-2 justify-center items-center px-2 md:justify-end md:items-end`}
        >
          <button className="text-Gray py-2 lg:py-2 text-sm lg:text-md  font-medium w-[30%] bigSm:w-[20%] md:w-[14%] lg:w-[10%] rounded-md border border-GrayLight hover:cursor-pointer transition duration-200 ease-in-out mt-2 lg:mt-5 active:translate-y-1">
            CANCEL
          </button>
          <button
            onClick={() => setUpdateForm(true)}
            disabled={!isDirty}
            type="submit"
            className="bg-Red text-white py-2 lg:py-2 text-sm lg:text-md  font-medium w-[30%] bigSm:w-[20%] md:w-[14%] lg:w-[10%] rounded-md border border-Red hover:cursor-pointer transition duration-200 ease-in-out mt-2 lg:mt-5 active:translate-y-1"
          >
            {screenLoading ? (
              <div className="loading loading-spinner loading-md"></div>
            ) : (
              <span>SAVE</span>
            )}
          </button>
        </div>

        {/* Logout  */}
        <div
          className={`${!updateForm
            ? "h-0 opacity-0 pointer-events-none"
            : "h-fit opacity-100 pointer-events-auto"
            } w-full flex gap-2 py-2 justify-end items-center px-2 md:justify-end md:items-end`}
        >
          <Link
            to={"/admin/dashboard"}
            className="bg-Red flex justify-center items-center text-white py-2 lg:py-2 text-sm lg:text-md  font-medium w-[30%] bigSm:w-[20%] md:w-[14%] lg:w-[10%] rounded-md border border-Red hover:cursor-pointer transition duration-200 ease-in-out mt-2 lg:mt-5 active:translate-y-1"
          >
            <span className="md:text-base">Dashboard</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="bg-Red text-white py-2 lg:py-2 text-sm lg:text-md  font-medium w-[30%] bigSm:w-[20%] md:w-[14%] lg:w-[10%] rounded-md border border-Red hover:cursor-pointer transition duration-200 ease-in-out mt-2 lg:mt-5 active:translate-y-1"
          >
            <span className="md:text-base">Logout</span>
          </button>
        </div>
      </form>

      {/* Orders  */}
      {/* heading  */}
      <div className="mainHeading flex flex-col justify-start items-start mb-10 tracking-wide px-5 mt-5 md:px-10 lg:mt-10 2xl:w-[1500px] 2xl:mx-auto">
        <h1 className="py-3 text-center text-2xl md:text-4xl font-bold">
          Orders Placed:
        </h1>
        <span className="bg-Red text-center w-[100px] bigSm:w-[150px] lg:w-[7%] h-[3px] sm:h-1"></span>
      </div>

      {/* heading 2 */}
      <div className="mainHeading px-5 md:px-10 2xl:w-[1500px] 2xl:mx-auto flex justify-between items-start tracking-wide sm:text-lg">
        <p>PRODUCT</p>
        <p>AMOUNT</p>
      </div>

      {/* orders containers */}
      <div className="px-5 mt-5 md:px-10 2xl:w-[1500px] 2xl:mx-auto w-full flex flex-col gap-6 mb-10">
        {(() => {
          const groupedOrders = [];
          const orderMap = {};

          allOrders?.forEach((product, index) => {
            const orderInfo = allOrdersData?.[index];
            if (!orderInfo) return;

            const id = orderInfo.orderId || `order-${index}`;
            if (!orderMap[id]) {
              orderMap[id] = {
                orderId: id,
                status: orderInfo.status,
                createdAt: orderInfo.createdAt,
                items: [],
              };
              groupedOrders.push(orderMap[id]);
            }

            orderMap[id].items.push({
              product,
              orderInfo,
            });
          });

          if (groupedOrders.length === 0) {
            return <p className="text-Gray text-lg">No Orders Placed Yet!</p>;
          }

          return groupedOrders.map((order, orderIndex) => {
            const isExpanded = expandedOrders[order.orderId] || false;
            const visibleItems = isExpanded
              ? order.items
              : order.items.slice(0, 1);

            const orderGrandTotal = order.items.reduce(
              (sum, { product, orderInfo }) => {
                const unitPrice = product.productDiscount
                  ? Number(product.productPrice) -
                  (Number(product.productPrice) * product.productDiscount) /
                  100
                  : Number(product.productPrice);
                return sum + unitPrice * Number(orderInfo.quantity || 1);
              },
              0
            );

            return (
              <div
                key={order.orderId}
                className="w-full border border-GrayLight rounded-lg p-4 md:p-6 bg-white"
              >
                {/* Order Container Header */}
                <div className="flex flex-wrap justify-between items-center gap-2 pb-3 mb-2 border-b border-GrayLight">
                  <div className="flex flex-wrap items-center gap-4 text-base sm:text-lg">
                    <span className="font-bold">Order #{orderIndex + 1}</span>
                    {order.createdAt && (
                      <span className="text-Gray text-sm sm:text-base">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    )}
                    <div className="flex gap-2">
                      <span className="underline">Status:</span>
                      <strong>{order.status || "Nill"}</strong>
                    </div>
                  </div>

                  <p className="text-Red font-bold tracking-wide text-lg">
                    Order Total: ${orderGrandTotal.toFixed(2)}
                  </p>
                </div>

                {/* Products inside this single order */}
                <div className="w-full flex flex-col">
                  {visibleItems.map(({ product, orderInfo }, idx) => (
                    <div
                      key={orderInfo._id || idx}
                      className="item flex w-full items-center gap-3 justify-between border-b border-GrayLight last:border-b-0 py-2"
                    >
                      {/* Compact Image */}
                      <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 rounded overflow-hidden border border-GrayLight/50">
                        <img
                          src={product.productImages?.[1] || product.productImages?.[0]}
                          className="w-full h-full object-cover"
                          alt="product"
                        />
                      </div>

                      {/* Compact Content */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center flex-1 mx-2 gap-1">
                        {/* Text */}
                        <div className="flex flex-col justify-start items-start sm:w-[60%]">
                          <h4 className="text-start font-medium tracking-wide text-sm sm:text-base line-clamp-1">
                            {product.productName}
                          </h4>
                          <p className="text-Gray font-semibold text-xs sm:text-sm">
                            $
                            {product.productDiscount
                              ? (
                                Number(product.productPrice) -
                                (Number(product.productPrice) * product.productDiscount) / 100
                              ).toFixed(2)
                              : Number(product.productPrice).toFixed(2)}
                          </p>
                        </div>

                        {/* Quantity */}
                        <div className="flex items-center gap-1.5 text-sm sm:text-base sm:w-[40%]">
                          <span className="text-Gray">Quan:</span>
                          <strong>{orderInfo.quantity || "Nill"}</strong>
                        </div>
                      </div>

                      {/* TOTAL */}
                      <div className="flex justify-end items-center">
                        <p className="text-Red font-bold tracking-wide text-sm sm:text-base">
                          $
                          {product.productDiscount
                            ? (
                              (Number(product.productPrice) -
                                (Number(product.productPrice) * product.productDiscount) / 100) *
                              Number(orderInfo.quantity || 1)
                            ).toFixed(2)
                            : (
                              Number(product.productPrice) * Number(orderInfo.quantity || 1)
                            ).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}

                </div>

                {/* Show More / Show Less */}
                {order.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedOrders((prev) => ({
                        ...prev,
                        [order.orderId]: !prev[order.orderId],
                      }))
                    }
                    className="flex items-center gap-2 mt-2 text-blue-600 font-medium hover:cursor-pointer"
                  >
                    {isExpanded
                      ? "Show Less"
                      : `Show ${order.items.length - 1} More`}
                    {isExpanded ? (
                      <FiChevronUp className="w-4 h-4" />
                    ) : (
                      <FiChevronDown className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            );
          });
        })()}
      </div>


      <NewsLetter />
      <Footer />
    </>
  );
};

export default User;
