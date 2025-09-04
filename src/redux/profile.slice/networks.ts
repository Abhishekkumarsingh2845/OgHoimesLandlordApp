import AsyncStorage from "@react-native-async-storage/async-storage";
import { catchHandling, Endpoint } from "../../Config/Config";
import { ContactDetailProps, getStaticContentResponse, userLoginResponseType, } from "../../Interfaces/interface";
import { ServiceResponse } from "../../utils/utli";


export const getProfileCall = async (body : string): Promise<ServiceResponse<userLoginResponseType>> => {
  console.log("inside getProfileCall",JSON.stringify(body) );
  
  try {
    const response = await Endpoint.get(`/landLordProfile?landLordId=${body?.landLordId}`);
    console.log('response in getProfileCall',JSON.stringify(response));

    return {
      status: response.data.success,
      message: response.data.message,
      response: response?.data,
    };
  }
  catch (error) {
    console.log(error, 'error in getProfileCall');
    return catchHandling(error);
  }
}

export const getDashBoardDetailsLandLord = async (
  timeframe?: string,
  propertyId?: string
): Promise<ServiceResponse<userLoginResponseType>> => {
  console.log("inside getDashBoardDetailsLandLord paramns",timeframe,'propertyId',propertyId);
  
  try {
    const params: Record<string, string> = {};

    if (timeframe) {
      params.timeframe = timeframe; // Include timeframe only if provided
    }

    if (propertyId) {
      params.propertyId = propertyId; // Include propertyId only if provided
    }

    const response = await Endpoint.get(`/getDashBoardDetailsLandLord`, { params });
    console.log(`/getDashBoardDetailsLandLord`, { params },'inside 44',JSON.stringify(response));
    return {
      status: response.data.success,
      message: response.data.message,
      response: response?.data,
    };
  }
  catch (error) {
    console.error(error, 'error in getDashBoardDetailsLandLord');
    return catchHandling(error);
  }
};


