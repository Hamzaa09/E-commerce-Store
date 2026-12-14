import Chart from "react-apexcharts";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

const ChartTwo = () => {
  const { allUsersCount = 0, nationalCustomers = 0, internationalCustomers = 0 } = useSelector(
    (state) => state.userSlice
  );

  // Not Specified users ka exact count (negative value se bachne ke liye Math.max)
  const notSpecifiedCustomers = Math.max(
    0,
    allUsersCount - (nationalCustomers + internationalCustomers)
  );

  const options = {
    chart: {
      type: "donut",
    },
    labels: [
      `National: ${nationalCustomers}`,
      `International: ${internationalCustomers}`,
      `Not Specified: ${notSpecifiedCustomers}`,
    ],
    legend: {
      position: "bottom",
      horizontalAlign: "center",
      fontSize: "16px", // "18em" bohot bara ho sakta hai, px zyada safe hai
      itemMargin: {
        horizontal: 5,
        vertical: 0,
      },
      markers: {
        width: 12,
        height: 12,
        radius: 12,
      },
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          legend: {
            position: "bottom",
            horizontalAlign: "center",
            fontSize: "14px",
            itemMargin: {
              horizontal: 5,
              vertical: 0,
            },
          },
        },
      },
    ],
  };

  // ApexCharts donut chart khud percentages calculate kar leta hai agar aap direct counts pass karein,
  // lekin agar percentages hi bhejni hain toh 0 division handle karna zaroori hai:
  const series =
    allUsersCount > 0
      ? [
        Number(((nationalCustomers / allUsersCount) * 100).toFixed(1)),
        Number(((internationalCustomers / allUsersCount) * 100).toFixed(1)),
        Number(((notSpecifiedCustomers / allUsersCount) * 100).toFixed(1)),
      ]
      : [];

  return (
    <div className="w-full flex flex-col gap-5 justify-around items-center h-full">
      <div className="flex justify-between items-start w-full">
        <Link to={"/admin/usersManagement"}>
          <h2 className="text-xl font-bold px-5 pt-5">Customers Statistics</h2>
        </Link>
      </div>

      <Chart
        options={options}
        series={series}
        type="donut"
        className="flex justify-center w-[90%] bigSm:w-[70%] sm:w-[60%] md:w-[55%] lg:w-[100%]"
      />
    </div>
  );
};

export default ChartTwo;
