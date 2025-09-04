import { catchHandling, Endpoint } from "../../Config/Config";
import { userLoginResponseType } from "../../Interfaces/interface";
import { ServiceResponse } from "../../utils/utli";

export const createLandlordProperty = async (body: any): Promise<ServiceResponse<userLoginResponseType>> => {
    console.log("body inside createLandlordProperty>>", JSON.stringify(body));

    try {
        const response = await Endpoint.post('/createProperty', body);
        console.log('inside createLandlordProperty', JSON.stringify(response));

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in Create verify...');
        return catchHandling(error);
    }
};

// get property list
// export const getLandlordProperty = async (body?: string): Promise<ServiceResponse<userLoginResponseType>> => {
//     console.log('searchsearch',body);

//     try {
//         // Construct the URL with search query parameter if provided
//         let url = '/getPropertyList';
//         if (body) {
//             url = `${url}?search=${encodeURIComponent(body?.search)}`;
//         }

//         const response = await Endpoint.get(url);

//         return {
//             status: response.status,
//             message: response.data.message,
//             response: response?.data
//         };
//     } catch (error) {
//         console.log(JSON.stringify(error), 'error in getPropertyList');
//         return catchHandling(error);
//     }
// };

interface PropertyRequestParams {
    search?: string;
    page?: number;
}

export const getLandlordProperty = async (
    params?: PropertyRequestParams
): Promise<ServiceResponse<userLoginResponseType>> => {
    console.log('Params for getLandlordProperty:', params);

    try {
        let url = '/getPropertyList';

        const queryParams: string[] = [];

        if (params?.search) {
            queryParams.push(`search=${encodeURIComponent(params.search)}`);
        }

        if (params?.page) {
            queryParams.push(`page=${params.page}`);
        }

        if (queryParams.length > 0) {
            url += `?${queryParams.join('&')}`;
        }

        const response = await Endpoint.get(url);
        console.log("inside url",url);
        

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in getPropertyList');
        return catchHandling(error);
    }
};


//delete property list
export const deleteLandlordProperty = async (body: any): Promise<ServiceResponse<userLoginResponseType>> => {
    // console.log("body inside deleteLandlordProperty",body);

    try {
        const response = await Endpoint.delete(`/deleteProperty?propertyId=${body?.propertyId}`);
        // console.log('inside deleteLandlordProperty', JSON.stringify(response));

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in deleteLandlordProperty');
        return catchHandling(error);
    }
};

//like property 
export const likeLandlordProperty = async (body: any): Promise<ServiceResponse<userLoginResponseType>> => {
    console.log("body inside likeLandlordProperty", body);

    try {
        const response = await Endpoint.post('/likeProperty', body);
        console.log('inside deleteLandlordProperty', JSON.stringify(response));

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in likeLandlordProperty');
        return catchHandling(error);
    }
};


//get NearBy property 
export const getLandlordNearByProperty = async (body: any): Promise<ServiceResponse<userLoginResponseType>> => {
    // console.log("body inside getLandlordNearByProperty",body);

    try {
        const response = await Endpoint.get(`/loandLordNearby?long=${body?.long}1&lat=${body?.lat}`);
        // console.log('inside getLandlordNearByProperty', JSON.stringify(response));

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in getLandlordNearByProperty');
        return catchHandling(error);
    }
};

//get NearBy property 
export const getPropertyDetails = async (body: any): Promise<ServiceResponse<userLoginResponseType>> => {
    // console.log("body inside getPropertyDetails",body);

    try {
        const response = await Endpoint.get(`/viewPropertyDetails?propertyId=${body?.propertyId}`);
        // console.log('inside getPropertyDetails', JSON.stringify(response));

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in getPropertyDetails');
        return catchHandling(error);
    }
}

//property full 
export const fullProperty = async (body: any): Promise<ServiceResponse<userLoginResponseType>> => {
    console.log("body inside fullProperty", body);

    try {
        const response = await Endpoint.put(`updateStatusOfFULL?status=${body?.status}&propertyId=${body?.propertyId}`);
        console.log('inside fullProperty', JSON.stringify(response));

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in fullProperty');
        return catchHandling(error);
    }
}

//update property 
export const updateLandLordProperty = async (body: any): Promise<ServiceResponse<userLoginResponseType>> => {
    // console.log("body inside updateLandLordProperty", JSON.stringify(body));

    try {
        const response = await Endpoint.put(`/updateProperty?propertyId=${body?.propertyId}`, { ...body.propertyDetail });
        console.log('inside fullProperty', JSON.stringify(response));

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in updateLandLordProperty');
        return catchHandling(error);
    }
}

//delete subloanlord 
export const deleteSubLandLord = async (body: any): Promise<ServiceResponse<userLoginResponseType>> => {
    console.log("body inside deleteSubLandLord", JSON.stringify(body?.subLandLordId));

    try {
        const response = await Endpoint.delete(`/deleteSubLandLord?subLandLordId=${body?.subLandLordId}`);
        console.log('inside deleteSubLandLord', JSON.stringify(response));

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in updateLandLordProperty');
        return catchHandling(error);
    }
}

//get sublanlord 
export const getSubLandLord = async (body: any): Promise<ServiceResponse<userLoginResponseType>> => {
    // console.log("body inside deleteSubLandLord", JSON.stringify(body?.propertyId));

    try {
        const response = await Endpoint.get(`getMyPropertySubLandLord?propertyId=${body?.propertyId}`);
        // console.log('inside deleteSubLandLord', JSON.stringify(response));

        return {
            status: response.status,
            message: response.data.message,
            response: response?.data
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in updateLandLordProperty');
        return catchHandling(error);
    }
}

type GetSubLandlordParams = {
    subLandLordId: string;
    search?: string;
    page?: number;
};

export const getSubLandlordProperty = async (
    params: GetSubLandlordParams
): Promise<ServiceResponse<userLoginResponseType>> => {
    console.log("inside params", params);
    try {
        // Updated endpoint path
        let url = '/getSunlandlordProperties';

        const queryParams: Record<string, string> = {
            subLandLordId: params.subLandLordId,
        };

        // Add optional parameters if available
        if (params.search) {
            queryParams.search = params.search;
        }

        if (params.page !== undefined) {
            queryParams.page = params.page.toString();
        }

        // Construct query string
        const queryString = new URLSearchParams(queryParams).toString();
        url += `?${queryString}`;
        console.log("inside url", queryString);

        const response = await Endpoint.get(url);
        console.log("inside response", JSON.stringify(response));
        return {
            status: response.status,
            message: response.data.message,
            response: response?.data,
        };
    } catch (error) {
        console.log(JSON.stringify(error), 'error in getSubLandlordProperty');
        return catchHandling(error);
    }
};
