// import React, { useEffect, useState } from "react";

// const DataTable = () => {
//   const [data, setData] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetch("https://bd.hisabapp.com/testapi.php")
//       .then((response) => response.json())
//       .then((result) => {
//         if (result.success) {
//           setData(result.data);
//         }
//       })
//       .catch((error) => console.error("Error fetching data:", error))
//       .finally(() => setLoading(false));
//   }, []);

//   return (
//     <div className="p-4">
//       <h2 className="text-xl font-bold mb-4">Data Table</h2>
//       {loading ? (
//         <p>Loading...</p>
//       ) : (
//         <table className="min-w-full border-collapse border border-gray-300">
//           <thead>
//             <tr className="bg-gray-200">
//               <th className="border border-gray-300 px-4 py-2">ID</th>
//               <th className="border border-gray-300 px-4 py-2">Register No</th>
//               <th className="border border-gray-300 px-4 py-2">First Name</th>
//             </tr>
//           </thead>
//           <tbody>
//             {data.map((item) => (
//               <tr key={item.id} className="hover:bg-gray-100">
//                 <td className="border border-gray-300 px-4 py-2">{item.id}</td>
//                 <td className="border border-gray-300 px-4 py-2">
//                   {item.register_no}
//                 </td>
//                 <td className="border border-gray-300 px-4 py-2">
//                   {item.first_name}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}
//     </div>
//   );
// };

// export default DataTable;
import React from 'react'

function ReferenceConfig() {
  return (
    <div>ReferenceConfig</div>
  )
}

export default ReferenceConfig