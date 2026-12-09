import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { Status } from "../Global/types/types";
import type { AppDispatch } from "./store";
import { API } from "../https";

export interface IFact {
    id: string,
    label: string,
    value: string,
    sortOrder: number
}

export interface IService {
    id: string,
    icon: string,
    color: string,
    title: string,
    short: string,
    detail: string,
    tags: string[],
    sortOrder: number
}

export interface IAboutme {
    id: string,
    name: string,
    role: string,
    photoUrl: string | null,
    intro: string[],
    location: string,
    timeZone: string,
    replyNote: string | null,
    openToWork: boolean,
    facts: IFact[],
    services: IService[]
}

// what the admin form sends. Everything is optional so update can send only what changed.
// name and role are required by the backend when adding.
export interface IAboutInput {
    name?: string,
    role?: string,
    intro?: string[],
    location?: string,
    timeZone?: string,
    openToWork?: boolean,
    replyNote?: string,
    photo?: File | null
}

// what the admin fact form sends. Leave sortOrder out to put a new fact at the end.
export interface IFactInput {
    label?: string,
    value?: string,
    sortOrder?: number
}

interface IAboutmeState {
    about: IAboutme | null,
    status: Status,             // for loading the page
    saveStatus: Status | null,  // for add / update / delete, so saving doesn't show the page loader
    saveError: string | null    // the message the backend sent when saving failed
}

const initialState: IAboutmeState = {
    about: null,
    status: Status.LOADING,
    saveStatus: null,
    saveError: null
}

const aboutmeSlice = createSlice({
    name: "aboutme",
    initialState,
    reducers: {
        setAbout(state: IAboutmeState, action: PayloadAction<IAboutme>) {
            state.about = action.payload
        },
        setStatus(state: IAboutmeState, action: PayloadAction<Status>) {
            state.status = action.payload
        },
        setSaveStatus(state: IAboutmeState, action: PayloadAction<Status | null>) {
            state.saveStatus = action.payload
            // a new save starts clean, the old error message is removed
            if (action.payload !== Status.ERROR) state.saveError = null
        },
        setSaveError(state: IAboutmeState, action: PayloadAction<string | null>) {
            state.saveError = action.payload
        }
    }
})

export const { setAbout, setStatus, setSaveStatus, setSaveError } = aboutmeSlice.actions
export default aboutmeSlice.reducer

// picks the message your controllers send, like "Please provide name, role"
function getErrorMessage(error: unknown): string {
    const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message
    return message || "Something went wrong. Please try again."
}

// turns the form values into form data, skipping anything not filled in
function toFormData(data: IAboutInput) {
    const formData = new FormData()
    if (data.name !== undefined) formData.append("name", data.name)
    if (data.role !== undefined) formData.append("role", data.role)
    if (data.intro !== undefined) formData.append("intro", JSON.stringify(data.intro))
    if (data.location !== undefined) formData.append("location", data.location)
    if (data.timeZone !== undefined) formData.append("timeZone", data.timeZone)
    if (data.openToWork !== undefined) formData.append("openToWork", String(data.openToWork))
    if (data.replyNote !== undefined) formData.append("replyNote", data.replyNote)
    if (data.photo) formData.append("photoUrl", data.photo) // key must match upload.single("photoUrl")
    return formData
}

const multipart = { headers: { "Content-Type": "multipart/form-data" } }

export function getAbout() {
    return async function getAboutThunk(dispatch: AppDispatch) {
        dispatch(setStatus(Status.LOADING))
        try {
            const response = await API.get("/about")
            if (response.status === 200) {
                dispatch(setAbout(response.data.data))
                dispatch(setStatus(Status.SUCCESS))
            } else {
                dispatch(setStatus(Status.ERROR))
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR))
        }
    }
}

/* ---------- About ---------- */
// every save thunk below returns true when it worked and false when it failed

export function addAbout(data: IAboutInput) {
    return async function addAboutThunk(dispatch: AppDispatch) {
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.post("/about", toFormData(data), multipart)
            if (response.status === 201) {
                await dispatch(getAbout()) // reload so facts and services come with it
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

export function updateAbout(data: IAboutInput) {
    return async function updateAboutThunk(dispatch: AppDispatch) {
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.patch("/about", toFormData(data), multipart)
            if (response.status === 200) {
                await dispatch(getAbout()) // update doesn't return data, so fetch the fresh copy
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

/* ---------- Facts ---------- */
// facts are read through getAbout, so after every change we fetch about again

export function addFact(data: IFactInput) {
    return async function addFactThunk(dispatch: AppDispatch) {
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.post("/fact", data)
            if (response.status === 201) {
                await dispatch(getAbout())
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

export function updateFact(data: IFactInput, id: string) {
    return async function updateFactThunk(dispatch: AppDispatch) {
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.patch("/fact/" + id, data)
            if (response.status === 200) {
                await dispatch(getAbout())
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

export function deleteFact(id: string) {
    return async function deleteFactThunk(dispatch: AppDispatch) {
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.delete("/fact/" + id)
            if (response.status === 200) {
                await dispatch(getAbout())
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