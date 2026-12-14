import Chart from "react-apexcharts";
import { getAllOrdersAdminThunk } from "../../../store/orders/order.thunk";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useMemo } from "react";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const ChartThree = ({ height = 350 }) => {
  const dispatch = useDispatch();
  const { allOrdersDataAdmin } = useSelector((state) => state.orderSlice);

  useEffect(() => {
    if (!allOrdersDataAdmin?.length) {
      dispatch(getAllOrdersAdminThunk());
    }
  }, [dispatch, allOrdersDataAdmin?.length]);

  const monthlySales = useMemo(() => {
    const counts = new Array(12).fill(0);
    if (!allOrdersDataAdmin?.length) return counts;

    const currentYear = new Date().getFullYear();
    const orders = allOrdersDataAdmin.flatMap((user) => user.orders || []);

    orders.forEach((order) => {
      const rawDate = order.createdAt || order.orderedAt;
      if (!rawDate) return;

      const date = new Date(rawDate);
      if (isNaN(date.getTime()) || date.getFullYear() !== currentYear) return;

      // Counts total units sold; use `+ 1` for line items or track orderId for unique orders
      counts[date.getMonth()] += order.quantity || 1;
    });

    return counts;
  }, [allOrdersDataAdmin]);

  const options = {
    chart: {
      id: "monthly-sales-bar",
      toolbar: { show: true },
      width: "100%",
    },
    xaxis: {
      categories: MONTH_NAMES,
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "45%",
        borderRadius: 5,
        borderRadiusApplication: "end",
      },
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: { width: "100%" },
          legend: { position: "bottom" },
        },
      },
    ],
  };

  const series = [
    {
      name: "Sales",
      data: monthlySales,
    },
  ];

  return (
    <div className="w-full">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold m-5 mb-0">Monthly Sales</h2>
      </div>

      <Chart options={options} series={series} type="bar" height={height} />
    </div>
  );
};

export default ChartThree;
