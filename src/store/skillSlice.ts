import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { Status } from "../Global/types/types";
import type { AppDispatch } from "./store";
import { API } from "../https";


export type SkillCategory = "frontend" | "backend" | "tools";
export interface ISkillDetail{
    id:string,
    name:string,
    category:SkillCategory,
    iconKey:string,
    color:string,
    note:string,
    orderIndex:number
}

// what the admin form sends. Leave orderIndex out to put a new skill at the end of its category.
export interface ISkillInput{
    name?:string,
    category?:SkillCategory,
    iconKey?:string,
    color?:string,
    note?:string,
    orderIndex?:number
}

interface ISkills{
    skill: ISkillDetail[],
    status: Status,             // for loading the list
    saveStatus: Status | null,  // for add / update / delete in the admin page
    saveError: string | null    // the message the backend sent when saving failed
}

const initialState:ISkills={
    skill: [],
    status: Status.LOADING,
    saveStatus: null,
    saveError: null
}

const skillSlice = createSlice({
    name:"skill",
    initialState,
    reducers:{
        setSkill(state:ISkills,action:PayloadAction<ISkillDetail[]>){
            state.skill = action.payload
        },
        setState(state:ISkills,action:PayloadAction<Status>){
            state.status = action.payload
        },
        setSaveStatus(state:ISkills,action:PayloadAction<Status | null>){
            state.saveStatus = action.payload
            // a new save starts clean, the old error message is removed
            if(action.payload !== Status.ERROR) state.saveError = null
        },
        setSaveError(state:ISkills,action:PayloadAction<string | null>){
            state.saveError = action.payload
        }

    }
})
export const {setSkill,setState,setSaveStatus,setSaveError} = skillSlice.actions
export default skillSlice.reducer

// picks the message your controller sends, like "That skill already exists in this category"
function getErrorMessage(error: unknown): string {
    const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message
    return message || "Something went wrong. Please try again."
}

export function getSkills(){
    return async function getSkillsThunk(dispatch:AppDispatch) {
        try {
            const response = await API.get("/skill")
            if(response.status === 200){
                dispatch(setSkill(response.data.data))
                dispatch(setState(Status.SUCCESS))
            }else{
                dispatch(setState(Status.ERROR))
            }
        } catch (error) {
           dispatch(setState(Status.ERROR))
        }
    }
}

// every save thunk below returns true when it worked and false when it failed.
// update and delete don't return the skill, so the list is fetched again each time.

export function addSkill(data: ISkillInput){
    return async function addSkillThunk(dispatch:AppDispatch){
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.post("/skill", data)
            if(response.status === 201){
                await dispatch(getSkills())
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

export function updateSkill(data: ISkillInput, id: string){
    return async function updateSkillThunk(dispatch:AppDispatch){
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.patch("/skill/" + id, data)
            if(response.status === 200){
                await dispatch(getSkills())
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

export function deleteSkill(id: string){
    return async function deleteSkillThunk(dispatch:AppDispatch){
        dispatch(setSaveStatus(Status.LOADING))
        try {
            const response = await API.delete("/skill/" + id)
            if(response.status === 200){
                await dispatch(getSkills())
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