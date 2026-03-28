// import axios from 'axios';
// import React, { useEffect, useState } from 'react';

// const ReferenceConfig = () => {
//   const [branches, setBranches] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   async function fetchBranches() {
//     const fd = new FormData();
//     fd.append('programType', 'getBranchDetails2');

//     try {
//       const response = await axios.post('https://api.sarvajna.co.in/erp/admin/getAllDetailsCurl', fd);

//       console.log('Fetched Branches:', response.data.data);

//       // Ensure the response is in the expected format
//       if (response.data && Array.isArray(response.data) && response.data.success) {
//         setBranches(response.data.data);
//       } else {
//         setError("Invalid response format");
//       }
//     } catch (error) {
//       setError(error.response ? error.response.data : "Network error");
//       console.error('Error fetching branches:', error);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     fetchBranches();
//   }, []);

//   return (
//     <div>
//       <h2>Branch Details</h2>

//       {loading && <p>Loading...</p>}
//       {error && <p style={{ color: "red" }}>Error: {error}</p>}

//       {!loading && !error && branches.length === 0 && <p>No branches found.</p>}

//       {!loading && !error && branches.length > 0 && (
//         <ul>
//           {branches.map((branch) => (
//             <li key={branch.name}> {/* Using branch.name as a unique key */}
//               <strong>{branch.name}</strong> - {branch.school_name} ({branch.branchTrust})
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// };

// export default ReferenceConfig;
import React from 'react';

function ResponseConfig() {
  return <div>ResponseConfig</div>;
}

export default ResponseConfig;
