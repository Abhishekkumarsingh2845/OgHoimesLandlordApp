import AsyncStorage from "@react-native-async-storage/async-storage";
import { catchHandling, Endpoint } from "../../Config/Config";
import { ContactDetailProps, getStaticContentResponse, userLoginResponseType, } from "../../Interfaces/interface";
import { ServiceResponse } from "../../utils/utli";
import { RootState } from "../store";
import { useSelector } from "react-redux";
import axios from "axios";

export const staticContent = async (): Promise<ServiceResponse<getStaticContentResponse>> => {
  try {

    const response = await Endpoint.get(`/landLordAboutUsContent`);
    console.log('response in 12', JSON.stringify(response));

    return {
      status: response.data.success,
      message: response.data.message,
      response: response.data
    }
  }
  catch (error) {
    console.log(error, 'error in static content response');
    return catchHandling(error);
  }
}
export const contact = async (): Promise<ServiceResponse<ContactDetailProps>> => {
  try {

    const response = await Endpoint.get(`/landLordContactUsContent`);
    return {
      status: response.data.success,
      message: response.data.message,
      response: response.data
    }
  }
  catch (error) {
    console.log(error, 'error in static content response');
    return catchHandling(error);
  }
}

export const privacyPolicy = async (): Promise<ServiceResponse<getStaticContentResponse>> => {
  try {

    const response = await Endpoint.get(`/landLordPrivacyPolicy`);
    return {
      status: response.data.success,
      message: response.data.message,
      response: response.data
    }
  }
  catch (error) {
    console.log(error, 'error in static content response');
    return catchHandling(error);
  }
}

export const termCondition = async (): Promise<ServiceResponse<getStaticContentResponse>> => {
  try {

    const response = await Endpoint.get(`/landLordTermsAndCondition`);
    return {
      status: response.data.success,
      message: response.data.message,
      response: response.data
    }
  }
  catch (error) {
    console.log(error, 'error in static content response');
    return catchHandling(error);
  }
}


export const deletes = async (): Promise<ServiceResponse<userLoginResponseType>> => {
  try {

    const response = await Endpoint.put(`/updatedLandLordStatus?status=deleted`);


    return {
      status: response.data.success,
      message: response.data.message,
    }
  }
  catch (error) {
    console.log(error, 'error in static content response');
    return catchHandling(error);
  }
}




export const logout = async (): Promise<ServiceResponse<userLoginResponseType>> => {
  try {

    const response = await Endpoint.post(`/logoutLandLord`);
    console.log('response in logout', JSON.stringify(response));
    return {
      status: response.data.success,
      message: response.data.message,
    }
  }
  catch (error) {
    console.log(error, 'error in logout');
    return catchHandling(error);
  }
}

export const getlandLordFaq = async (): Promise<ServiceResponse<userLoginResponseType>> => {
  try {

    const response = await Endpoint.get(`/getFaqsForLandLord?appType=LandLord`);

    return {
      status: response.data.success,
      message: response.data.message,
      response: response.data
    }
  }
  catch (error) {
    console.log(error, 'error getlandLordFaq');
    return catchHandling(error);
  }
}

export const getNotificationList = async (): Promise<ServiceResponse<userLoginResponseType>> => {
  // console.log("inside noti body",body);

  try {

    const response = await Endpoint.get(`/getNotificationLandlord`);

    return {
      status: response.data.success,
      message: response.data.message,
      response: response.data
    }
  }
  catch (error) {
    console.log(error, 'error getNotificationList');
    return catchHandling(error);
  }
}


interface GetProfileParams {
  landLordId: string;
}

export const getLandLordProfile = async ({ landLordId }: GetProfileParams): Promise<ServiceResponse<userLoginResponseType>> => {
  try {
    const response = await Endpoint.get(`/landLordProfile?landLordId=${landLordId}`);
    return {
      status: response.data.success,
      message: response.data.message,
      response: response?.data,
    };
  } catch (error) {
    console.log(error, 'error in getProfileCall');
    return catchHandling(error);
  }
};
interface EditUserRoomParams {
  userId: string;
  documents: {
    studentAadhar?: string;
    studentJobId?: string;
    homeState?: string;
    collegeName?: string;
    roomNumber?: string;
  };
}

interface EditUserRoomResponse {
  success: boolean;
  message: string;
  data?: any;
}
export const editUserRoomNum = async (
  params: EditUserRoomParams
): Promise<ServiceResponse<EditUserRoomResponse>> => {
  try {
    const response = await Endpoint.put('/editUserRoomNum', params);

    return {
      status: response.data.success,
      message: response.data.message,
      response: response.data,
    };
  } catch (error) {
    console.log(error, 'error in editUserRoomNum');
    return catchHandling(error);
  }
};


//payment 

interface GetUserTransactionsParams {
  proId: string;
  status: string; // e.g. "success", "pending", "failed"
}

interface GetUserTransactionsResponse {
  success: boolean;
  message: string;
  data?: any; // you can define a proper structure if known
}

export const getUserTransactions = async (
  params: GetUserTransactionsParams
): Promise<ServiceResponse<GetUserTransactionsResponse>> => {
  console.log("inside getUserTransactions", JSON.stringify(params));

  try {
    const query = `?proId=${params.proId}&status=${params.status}`;
    const response = await Endpoint.get(`/userTransactions${query}`);
    console.log("inside response", JSON.stringify(response));

    return {
      status: response.data.success,
      message: response.data.message,
      response: response.data,
    };
  } catch (error) {
    console.log(error, 'error in getUserTransactions');
    return catchHandling(error);
  }
};

//Accpet reject


interface UpdateCashTransactionParams {
  transId: string;
  ownerStatus: 'Accept' | 'Reject';
}
interface UpdateCashTransactionResponse {
  success: boolean;
  message: string;
  data?: any;
}
export const updateCashTransaction = async (
  params: UpdateCashTransactionParams
): Promise<ServiceResponse<UpdateCashTransactionResponse>> => {
  console.log("inside updateCashTransaction",JSON.stringify(params));
  
  try {
    // Construct query string from params
    const query = `?transId=${params.transId}&ownerStatus=${params.ownerStatus}`;

    const response = await Endpoint.put(`/updateCashTransactions${query}`);

    return {
      status: response.data.success,
      message: response.data.message,
      response: response.data,
    };
  } catch (error) {
    console.log(error, 'error in updateCashTransaction');
    return catchHandling(error);
  }
};

