import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { Status } from "../Global/types/types";
import type { AppDispatch } from "./store";
import { API } from "../https";

 export interface IProfile{
   id:string,
   name:string,
   role:string,
   tagline:string,
   location:string,
   email:string,
   profileImage:string,
   resumeUrl:string,
   githubUrl:string,
   linkedinUrl:string,
   instagramUrl:string,
   facebookUrl:string
}
interface IHero{
    profile: IProfile | null,
    status : Status
}

const initialState:IHero ={
 profile: null,
 status:Status.LOADING
}

const heroSlice = createSlice({
    name:"hero",
    initialState,
    reducers:{
        setProfile(state:IHero,action:PayloadAction<IProfile>){
            state.profile = action.payload
        },
        setStatus(state:IHero,action:PayloadAction<Status>){
            state.status = action.payload
        }
    }
})
export const {setProfile,setStatus} = heroSlice.actions
export default heroSlice.reducer

export function getProfile(){
    return async function getProfileThunk(dispatch:AppDispatch) {
        try {
            const response = await API.get("/profile")
            if (response.status === 200){
                dispatch(setStatus(Status.SUCCESS))
                dispatch(setProfile(response.data.data))
            }else{
               dispatch(setStatus(Status.ERROR)) 
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR)) 
        }
    }
}
export function updateProfile(data: IProfile,id:string){
    return async function updateProfileThunk(dispatch:AppDispatch) {
        dispatch(setStatus(Status.LOADING))
        try {
            const response = await API.patch("/profile/" + id, data)
            if (response.status === 200){
                dispatch(setProfile(response.data.data))
                dispatch(setStatus(Status.SUCCESS))
            }else{
               dispatch(setStatus(Status.ERROR)) 
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR)) 
        }
    }
}