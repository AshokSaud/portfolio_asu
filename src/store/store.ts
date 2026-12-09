import { configureStore } from "@reduxjs/toolkit";

import heroSlice from "./heroSlice"
import aboutSlice from "./aboutSlice"
import skillSlice from "./skillSlice"
import contactSlice from "./contactSlice"
import adminProjectSlice from "./adminProjectSlice"
import adminServiceSlice from "./adminServiceSlice"


const store = configureStore({
    reducer:{
        hero : heroSlice,
        about : aboutSlice,
        skill : skillSlice,
        contact : contactSlice,
        aproject : adminProjectSlice,
        aservice : adminServiceSlice

    }
})
export default store

export type AppDispatch = typeof store.dispatch
export type RootState = ReturnType<typeof store.getState>