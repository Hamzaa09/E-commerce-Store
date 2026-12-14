import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersAdminThunk } from "../../../store/orders/order.thunk";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";

const OrdersDiv = ({ value }) => {
  const dispatch = useDispatch();
  const { allOrdersDataAdmin, allOrdersAdmin } = useSelector(
    (state) => state.orderSlice
  );
  const [Order, setOrder] = useState([]);
  const [expandedUsers, setExpandedUsers] = useState({});
  const [expandedOrders, setExpandedOrders] = useState({});

  const productIDs = allOrdersAdmin.flatMap((item) => item);
  const productMap = {};
  productIDs.forEach((p) => {
    if (p?._id) productMap[p._id] = p;
  });

  useEffect(() => {
    dispatch(getAllOrdersAdminThunk());
  }, [dispatch]);

  useEffect(() => {
    if (value) {
      setOrder(
        allOrdersDataAdmin.filter((user) =>
          user.email?.toLowerCase().includes(value.toLowerCase())
        )
      );
    } else {
      setOrder(allOrdersDataAdmin);
    }
  }, [value, allOrdersAdmin, allOrdersDataAdmin]);

  const toggleUserExpand = (userId) => {
    setExpandedUsers((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const toggleOrderExpand = (orderId) => {
    setExpandedOrders((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  // User ke flat items ko orderId ke zariye group karna
  const groupOrdersByOrderId = (items = []) => {
    const grouped = [];
    const map = {};

    items.forEach((item, index) => {
      const id = item.orderId || `order-${index}`;
      if (!map[id]) {
        map[id] = {
          orderId: id,
          status: item.status,
          createdAt: item.createdAt,
          products: [],
        };
        grouped.push(map[id]);
      }
      map[id].products.push(item);
    });

    return grouped;
  };

  let rowNumber = 0;

  return (
    <div className="w-full overflow-auto">
      <div
        className={`bg-white min-w-[800px] md:w-full border border-GrayLight rounded-lg ${
          value ? "h-80" : "h-[81vh]"
        } overflow-y-scroll transition-all duration-1000 ease-in-out`}
      >
        <table className="h-fit w-full table-fixed group">
          <thead>
            <tr className="w-full sticky top-0 bg-white group-hover:shadow-sm [&>th]:text-start [&>th]:pl-5 [&>th]:py-4 [&>th]:text-xl [&>th]:font-semibold mb-5 z-10">
              <th className="px-4 w-[10%] whitespace-nowrap">S No.</th>
              <th className="px-4 w-[35%] whitespace-nowrap">User</th>
              <th className="px-4">Orders & Products</th>
            </tr>
          </thead>

          <tbody>
            {Order?.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="mainHeading flex flex-col justify-start items-start md:justify-center md:items-center mb-15 tracking-wide px-5 mt-5 md:px-10 lg:mt-10"
                >
                  <h1 className="py-3 text-center text-2xl md:text-3xl font-bold">
                    No Orders
                  </h1>
                  <span className="bg-Red w-[100px] lg:w-[10%] h-1"></span>
                </td>
              </tr>
            )}

            {Order.map((user) => {
              if (!user.orders?.length) return null;

              rowNumber += 1;
              const groupedOrders = groupOrdersByOrderId(user.orders);
              const isUserExpanded = expandedUsers[user._id] || false;
              const visibleOrders = isUserExpanded
                ? groupedOrders
                : groupedOrders.slice(0, 1);

              return (
                <tr
                  key={user._id}
                  className="[&>td]:text-start [&>td]:text-base [&>td]:py-3 border-b border-GrayLight last:border-b-transparent hover:bg-WhiteLight/40 align-top"
                >
                  <td className="pl-5 pt-4">{rowNumber}</td>

                  <td className="flex justify-start items-center gap-3 pl-4 pt-3">
                    <img
                      loading="lazy"
                      decoding="async"
                      className="w-11 h-11 rounded-full object-cover"
                      src="/ProfilePhoto.jpeg"
                      alt="Rounded avatar"
                    />
                    <p className="break-all">{user.email}</p>
                  </td>

                  <td className="pr-5">
                    <div className="flex flex-col gap-3">
                      {visibleOrders.map((order, orderIdx) => (
                        <OrderGroupCard
                          key={order.orderId}
                          order={order}
                          orderIndex={orderIdx}
                          productMap={productMap}
                          isExpanded={expandedOrders[order.orderId] || false}
                          onToggle={() => toggleOrderExpand(order.orderId)}
                        />
                      ))}
                    </div>

                    {/* User ke baki orders expand karne ka button */}
                    {groupedOrders.length > 1 && (
                      <button
                        type="button"
                        className="flex items-center gap-1.5 mt-2 text-blue-600 text-sm font-medium hover:cursor-pointer"
                        onClick={() => toggleUserExpand(user._id)}
                      >
                        {isUserExpanded
                          ? "Show Less Orders"
                          : `Show ${groupedOrders.length - 1} More Order${
                              groupedOrders.length - 1 > 1 ? "s" : ""
                            }`}
                        {isUserExpanded ? (
                          <FiChevronUp className="w-4 h-4" />
                        ) : (
                          <FiChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const OrderGroupCard = ({
  order,
  orderIndex,
  productMap,
  isExpanded,
  onToggle,
}) => {
  const visibleProducts = isExpanded
    ? order.products
    : order.products.slice(0, 1);

  return (
    <div className="border border-GrayLight rounded-md p-3 bg-white">
      {/* Order Header */}
      <div className="flex flex-wrap justify-between items-center gap-2 pb-2 mb-2 border-b border-GrayLight text-sm">
        <div className="flex items-center gap-3">
          <span className="font-bold">Order #{orderIndex + 1}</span>
          {order.createdAt && (
            <span className="text-Gray text-xs">
              {new Date(order.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-WhiteLight">
          Status: {order.status || "Pending"}
        </span>
      </div>

      {/* Products inside this Order */}
      <div className="flex flex-col divide-y divide-GrayLight/60">
        {visibleProducts.map((item, idx) => (
          <div
            key={item._id || idx}
            className="flex justify-between items-center py-2 first:pt-0 last:pb-0 gap-3"
          >
            <div className="flex items-center gap-3">
              <img
                className="w-10 h-10 rounded-sm object-cover border border-GrayLight/50"
                src={productMap[item.product]?.productImages?.[0]}
                alt="Product"
                loading="lazy"
                decoding="async"
              />
              <p className="text-sm font-medium break-words">
                {productMap[item.product]?.productName}
              </p>
            </div>
            <p className="text-sm whitespace-nowrap">
              <strong>Qty: </strong>
              {item.quantity}
            </p>
          </div>
        ))}
      </div>

      {/* Order ke andar zyada products hon to toggle */}
      {order.products.length > 1 && (
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1 mt-2 text-xs text-blue-600 font-medium hover:cursor-pointer"
        >
          {isExpanded
            ? "Show Less"
            : `Show ${order.products.length - 1} More Product${
                order.products.length - 1 > 1 ? "s" : ""
              }`}
          {isExpanded ? (
            <FiChevronUp className="w-3.5 h-3.5" />
          ) : (
            <FiChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      )}
    </div>
  );
};

export default OrdersDiv;
