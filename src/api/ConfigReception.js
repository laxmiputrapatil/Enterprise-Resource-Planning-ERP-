import { axiosInstance } from './apiInstance';

async function getReferenceData(fd) {
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function addReferenceData(fd) {
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function editReferenceData(fd) {
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function deleteReferenceData(fd) {
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

// Response
async function getResponseData(fd) {
  fd.append('programType', 'getResponseDetails');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

  try {
    //
    const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function addResponseData(fd) {
  fd.append('programType', 'addResponse');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

  try {
    const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function editResponseData(fd) {
  fd.append('programType', 'updateResponse');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

  try {
    const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function deleteResponseData(fd) {
  fd.append('programType', 'deleteResponse');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
// Calling Purpose
async function getCallingPurposeData(fd) {
  fd.append('programType', 'getCallPurposeDetails');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    // /reception/configReception_callPurposeCurl
    const response = await axiosInstance.post('/reception/configReception_callPurposeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function addCallingPurposeData(fd) {
  fd.append('programType', 'addCallPurpose');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('/reception/configReception_callPurposeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function editCallingPurposeData(fd) {
  fd.append('programType', 'updateCallPurpose');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('/reception/configReception_callPurposeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function deleteCallingPurposeData(fd) {
  fd.append('programType', 'deleteCallPurpose');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('/reception/configReception_callPurposeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function getDetailsForUpdateData(fd) {
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('/reception/configReception_callPurposeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function getCallPurposeDetailsForSelectData(id) {
  const fd = new FormData();
  fd.append('branch', id);
  fd.append('programType', 'getCallPurposeDetailsForSelect');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_callPurposeCurl', fd);
    return response.data;
  } catch (error) {
    console.error(error);
    return error;
  }
}
// VisitingPurpose
async function getVisitingPurposeData(fd) {
  fd.append('programType', 'getVisitorPurposeDetails');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    //
    const response = await axiosInstance.post('reception/configReception_visitingCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function addVisitingPurposeData(fd) {
  fd.append('programType', 'addVisitorPurpose');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_visitingCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function editVisitingPurposeData(fd) {
  fd.append('programType', 'updateVisitorPurpose');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_visitingCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function deleteVisitingPurposeData(fd) {
  fd.append('programType', 'deleteVisitorPurpose');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_visitingCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function getVisitingPurposeDetailsForSelectData(id) {
  const fd = new FormData();
  fd.append('branch', id);
  fd.append('programType', 'getVisitingPurposeDetailsForSelect');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_visitingCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
// ComplaintType
async function getComplaintTypeData(fd) {
  fd.append('programType', 'getComplaintTypeDetails');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    //
    const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function addComplaintTypeData(fd) {
  fd.append('programType', 'addComplaintType');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function editComplaintTypeData(fd) {
  fd.append('programType', 'updateComplaintType');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function deleteComplaintTypeData(fd) {
  fd.append('programType', 'deleteComplaintType');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

async function getComplaintTypeDataAll(id) {
  const fd = new FormData();
  fd.append('branch', id);
  fd.append('programType', 'getComplaintTypeDetailsAll');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('sessionId', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    //
    const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

export {
  getReferenceData,
  addReferenceData,
  editReferenceData,
  deleteReferenceData,
  getResponseData,
  addResponseData,
  editResponseData,
  deleteResponseData,
  getCallingPurposeData,
  addCallingPurposeData,
  editCallingPurposeData,
  deleteCallingPurposeData,
  getVisitingPurposeData,
  addVisitingPurposeData,
  editVisitingPurposeData,
  deleteVisitingPurposeData,
  getComplaintTypeData,
  addComplaintTypeData,
  editComplaintTypeData,
  deleteComplaintTypeData,
  getComplaintTypeDataAll,
  getCallPurposeDetailsForSelectData,
  getDetailsForUpdateData,
  getVisitingPurposeDetailsForSelectData,
};
