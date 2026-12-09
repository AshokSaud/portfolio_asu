import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { Status } from "../Global/types/types"
import type { AppDispatch } from "./store"
import { API } from "../https"



   export interface IProject {
       id: string
       title: string
       description: string
       liveUrl: string
       githubUrl: string
       imageUrl: string
       tags: string[]
       featured: boolean
       orderIndex: number
   }

// data sent when adding or updating (no id)
export type IProjectInput = Omit<IProject, "id">

interface IProjectState {
    projects: IProject[]
    status: Status
}

const initialState: IProjectState = {
    projects: [],
    status: Status.LOADING
}

const adminProjectSlice = createSlice({
    name: "project",
    initialState,
    reducers: {
        setProjects(state: IProjectState, action: PayloadAction<IProject[]>) {
            state.projects = action.payload
        },
        addProjectToList(state: IProjectState, action: PayloadAction<IProject>) {
            state.projects.push(action.payload)
        },
        updateProjectInList(state: IProjectState, action: PayloadAction<IProject>) {
            const index = state.projects.findIndex(p => p.id === action.payload.id)
            if (index !== -1) state.projects[index] = action.payload
        },
        removeProjectFromList(state: IProjectState, action: PayloadAction<string>) {
            state.projects = state.projects.filter(p => p.id !== action.payload)
        },
        setStatus(state: IProjectState, action: PayloadAction<Status>) {
            state.status = action.payload
        }
    }
})

export const {
    setProjects,
    addProjectToList,
    updateProjectInList,
    removeProjectFromList,
    setStatus
} = adminProjectSlice.actions
export default adminProjectSlice.reducer


export function fetchProjects() {
    return async function fetchProjectsThunk(dispatch: AppDispatch) {
        dispatch(setStatus(Status.LOADING))
        try {
            const response = await API.get("/project")
            if (response.status === 200) {
                dispatch(setProjects(response.data.data))
                dispatch(setStatus(Status.SUCCESS))
            } else {
                dispatch(setStatus(Status.ERROR))
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR))
        }
    }
}


export function addProject(data: FormData) {
    return async function addProjectThunk(dispatch: AppDispatch) {
        dispatch(setStatus(Status.LOADING))
        try {
            const response = await API.post("/project", data,{
                headers:{
                    "Content-Type": "multipart/form-data"
                }
            })
            if (response.status === 200 || response.status === 201) {
                dispatch(addProjectToList(response.data.data))
                dispatch(setStatus(Status.SUCCESS))
            } else {
                dispatch(setStatus(Status.ERROR))
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR))
        }
    }
}


export function updateProject(data: FormData, id: string) {
    return async function updateProjectThunk(dispatch: AppDispatch) {
        dispatch(setStatus(Status.LOADING))
        try {
            const response = await API.patch("/project/" + id, data,{
                headers:{
                    "Content-Type": "multipart/form-data"
                }
            })
            if (response.status === 200) {
                dispatch(updateProjectInList(response.data.data))
                dispatch(setStatus(Status.SUCCESS))
            } else {
                dispatch(setStatus(Status.ERROR))
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR))
        }
    }
}


export function deleteProject(id: string) {
    return async function deleteProjectThunk(dispatch: AppDispatch) {
        dispatch(setStatus(Status.LOADING))
        try {
            const response = await API.delete("/project/" + id)
            if (response.status === 200) {
                dispatch(removeProjectFromList(id))
                dispatch(setStatus(Status.SUCCESS))
            } else {
                dispatch(setStatus(Status.ERROR))
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR))
        }
    }
}