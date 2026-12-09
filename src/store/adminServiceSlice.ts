import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { Status } from "../Global/types/types";
import type { AppDispatch } from "./store";
import { API } from "../https";

// a service as the admin sees it (hidden ones are included)
export interface IAdminService {
    id: string,
    icon: string,
    color: string,
    title: string,
    short: string,
    detail: string,
    tags: string[],
    sortOrder: number,
    isVisible: boolean
}

// what the admin form sends. Leave sortOrder out to put a new service at the end.
export interface IServiceInput {
    icon?: string,
    color?: string,
    title?: string,
    short?: string,
    detail?: string,
    tags?: string[],
    sortOrder?: number,
    isVisible?: boolean
}

interface IAdminServiceState {
    services: IAdminService[],
    status: Status,             // for loading the table
    saveStatus: Status | null,  // for add / update / delete
    saveError: string | null    // the message the backend sent when saving failed
}

const initialState: IAdminServiceState = {
    services: [],
    status: Status.LOADING,
    saveStatus: null,
    saveError: null
}

const adminServiceSlice = createSlice({
    name: "adminService",
    initialState,
    reducers: {
        setServices(state: IAdminServiceState, action: PayloadAction<IAdminService[]>) {
            state.services = action.payload
        },
        setStatus(state: IAdminServiceState, action: PayloadAction<Status>) {
            state.status = action.payload
        },
        setSaveStatus(state: IAdminServiceState, action: PayloadAction<Status | null>) {
            state.saveStatus = action.payload
            if (action.payload !== Status.ERROR) state.saveError = null
        },
        setSaveError(state: IAdminServiceState, action: PayloadAction<string | null>) {
            state.saveError = action.payload
        }
    }
})

export const { setServices, setStatus, setSaveStatus, setSaveError } = adminServiceSlice.actions
export default adminServiceSlice.reducer

// picks the message your controller sends, like "color must be a hex value like #61DAFB"
function getErrorMessage(error: unknown): string {
    const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message
    return message || "Something went wrong. Please try again."
}

// GET all services, hidden ones too
export function fetchServices() {
    return async function fetchServicesThunk(dispatch: AppDispatch) {
        dispatch(setStatus(Status.LOADING))
        try {
            const response = await API.get("/service")
            if (response.status === 200) {
                dispatch(setServices(response.data.data))
                dispatch(setStatus(Status.SUCCESS))
            } else {
                dispatch(setStatus(Status.ERROR))
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR))
        }
    }
}

// every save thunk below returns true when it worked and false when it failed.
// update and delete don't return the service, so the list is fetched again each time.

export function addService(data: IServiceInput) {
    return async function addServiceThunk(dispatch: AppDispatch) {
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.post("/service", data)
            if (response.status === 201) {
                await dispatch(fetchServices())
                dispatch(setSaveStatus(Status.SUCCESS))
                return true
            }
            dispatch(setSaveStatus(Status.ERROR))
            return false
        } catch (error) {
            dispatch(setSaveError(getErrorMessage(error)))
            dispatch(setSaveStatus(Status.ERROR))
            return false
        }
    }
}

export function updateService(data: IServiceInput, id: string) {
    return async function updateServiceThunk(dispatch: AppDispatch) {
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.patch("/service/" + id, data)
            if (response.status === 200) {
                await dispatch(fetchServices())
                dispatch(setSaveStatus(Status.SUCCESS))
                return true
            }
            dispatch(setSaveStatus(Status.ERROR))
            return false
        } catch (error) {
            dispatch(setSaveError(getErrorMessage(error)))
            dispatch(setSaveStatus(Status.ERROR))
            return false
        }
    }
}

export function deleteService(id: string) {
    return async function deleteServiceThunk(dispatch: AppDispatch) {
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.delete("/service/" + id)
            if (response.status === 200) {
                await dispatch(fetchServices())
                dispatch(setSaveStatus(Status.SUCCESS))
                return true
            }
            dispatch(setSaveStatus(Status.ERROR))
            return false
        } catch (error) {
            dispatch(setSaveError(getErrorMessage(error)))
            dispatch(setSaveStatus(Status.ERROR))
            return false
        }
    }
}