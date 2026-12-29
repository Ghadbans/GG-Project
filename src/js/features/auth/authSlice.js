import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: 'user',
    initialState: { 
        data: {
            userName: '',
            role: '',
            selectedBranch: null,
            tenantId: '',
            isSuperAdmin: false,
            superAdminRole: 'none',
        },
        tenant: null,
        loading: true
 },
    reducers: {
        setUser: (state, action) => {
            state.data = { ...state.data, ...(action.payload || {}) };
            state.loading = false;
            if (action.payload && action.payload.userName) {
                try { localStorage.setItem('currentUserName', action.payload.userName); } catch (e) {}
            }
        },
        setTenant: (state, action) => {
            state.tenant = action.payload || null;
        },
        setBranch: (state, action) => {
            if (state.data) {
                state.data.selectedBranch = action.payload;
            }
        },
        logOut: (state) => {
            state.data = {
                userName: '',
                role: '',
                selectedBranch: null,
                tenantId: '',
                isSuperAdmin: false,
                superAdminRole: 'none',
            };
            state.tenant = null;
            state.loading = true;
            try {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                localStorage.removeItem('currentUserName');
            } catch (e) {}
        }
    },
})

export const { setUser, setTenant, setBranch, logOut } = userSlice.actions
export const selectCurrentUser = (state) => state.user;
export const selectCurrentTenant = (state) => state.user?.tenant || null;
export default userSlice.reducer;
