import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { Status } from "../Global/types/types";
import type { AppDispatch } from "./store";
import { API } from "../https";


export interface IContactFormat{
    id:string,
    myName:string,
    email: string
    subject: string
    description :string
    createdAt?: string   // comes from the database, used by the admin page
}

interface IContact{
    contact: IContactFormat[],
    status : Status
}

const initialState:IContact ={
    contact : [],
    status: Status.LOADING
}

const contactSlice = createSlice({
    name: "Mails",
    initialState,
    reducers:{
        setContact(state:IContact,action:PayloadAction<IContactFormat[]>){
            state.contact = action.payload
        },
        createContact(state:IContact ,action:PayloadAction<IContactFormat>){
            state.contact.push(action.payload)
        },
        removeContact(state:IContact,action:PayloadAction<string>){
            state.contact = state.contact.filter(c => c.id !== action.payload)
        },
        setStatus(state:IContact,action:PayloadAction<Status>){
            state.status = action.payload
        }
    }
})
export const {setContact,setStatus,createContact,removeContact}= contactSlice.actions
export default contactSlice.reducer

export function getAllContacts(){
    return async function getAllContactsThunk(dispatch:AppDispatch){
        dispatch(setStatus(Status.LOADING))
        try {
            const response = await API.get("/contact")
            if(response.status === 200){
                dispatch(setContact(response.data.data))
                dispatch(setStatus(Status.SUCCESS))
            }else{
                dispatch(setStatus(Status.ERROR))
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR))
        }
    }
}
export function createContacts(data: Omit<IContactFormat, "id" | "createdAt">){
    return async function createContactsThunk(dispatch:AppDispatch){
        try {
            const response = await API.post("/contact",data,{
                headers:{
                    "Content-Type": "application/json"
                }
            })
            if(response.status === 201){

                dispatch(setStatus(Status.SUCCESS))
            }else{
                dispatch(setStatus(Status.ERROR))
            }
        } catch (error) {
            dispatch(setStatus(Status.ERROR))
        }
    }
}

// admin: delete one message. Returns true when it worked and false when it failed.
export function deleteContact(id: string){
    return async function deleteContactThunk(dispatch:AppDispatch){
        try {
            const response = await API.delete("/contact/" + id)
            if(response.status === 200){
                dispatch(removeContact(id))
                return true
            }
            return false
        } catch (error) {
            return false
        }
    }
}