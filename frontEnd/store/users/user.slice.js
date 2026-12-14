import { createSlice } from "@reduxjs/toolkit";
import {
  addToCartThunk,
  getAllUsersCountThunk,
  getAllUsersThunk,
  getCartThunk,
  getUserThunk,
  loginUserThunk,
  logoutUserThunk,
  signupUserFacebookThunk,
  signupUserGoogleThunk,
  signupUserThunk,
  updateUserThunk,
} from "./user.thunk";

const initialState = {
  authCheck: false,
  userProfile: null,
  screenLoading: true,
  cart: null,
  cartLength: null,
  favorite: null,
  orders: null,
  allOrders: null,
  allUsers: null,
  allUsersCount: null,
  nationalCustomers: null,
  internationalCustomers: null,
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // signup
    builder.addCase(signupUserThunk.pending, (state, action) => {
      state.authCheck = false;
      state.screenLoading = true;
    });
    builder.addCase(signupUserThunk.fulfilled, (state, action) => {
      state.screenLoading = false;
      state.authCheck = true;
      state.userProfile = action.payload?.user;
    });
    builder.addCase(signupUserThunk.rejected, (state, action) => {
      state.authCheck = false;
      state.screenLoading = false;
    });

    // login
    builder.addCase(loginUserThunk.pending, (state, action) => {
      state.screenLoading = true;
      state.authCheck = false;
    });
    builder.addCase(loginUserThunk.fulfilled, (state, action) => {
      state.screenLoading = false;
      state.authCheck = true;
      state.userProfile = action.payload?.user;
    });
    builder.addCase(loginUserThunk.rejected, (state, action) => {
      state.screenLoading = false;
      state.authCheck = false;
    });

    // get user
    builder.addCase(getUserThunk.pending, (state, action) => {});
    builder.addCase(getUserThunk.fulfilled, (state, action) => {
      state.screenLoading = false;
      state.userProfile = action.payload?.User;
      state.authCheck = true;
    });
    builder.addCase(getUserThunk.rejected, (state, action) => {
      state.screenLoading = false;
      state.userProfile = null;
      state.authCheck = false;
    });

    // get all users count
    builder.addCase(getAllUsersCountThunk.pending, (state, action) => {});
    builder.addCase(getAllUsersCountThunk.fulfilled, (state, action) => {
      state.allUsersCount = action.payload?.getAllUsersCount;
      state.nationalCustomers = action.payload?.nationalCustomers;
      state.internationalCustomers = action.payload?.internationalCustomers;
    });
    builder.addCase(getAllUsersCountThunk.rejected, (state, action) => {});

    // get all users
    builder.addCase(getAllUsersThunk.pending, (state, action) => {});
    builder.addCase(getAllUsersThunk.fulfilled, (state, action) => {
      state.allUsers = action.payload?.allUsers;
    });
    builder.addCase(getAllUsersThunk.rejected, (state, action) => {});

    // update
    builder.addCase(updateUserThunk.pending, (state, action) => {
      state.screenLoading = true;
    });
    builder.addCase(updateUserThunk.fulfilled, (state, action) => {
      state.screenLoading = false;
      state.userProfile = action.payload?.User;
    });
    builder.addCase(updateUserThunk.rejected, (state, action) => {
      state.screenLoading = false;
    });

    // logout
    builder.addCase(logoutUserThunk.pending, (state, action) => {
      state.screenLoading = true;
    });
    builder.addCase(logoutUserThunk.fulfilled, (state, action) => {
      state.authCheck = false;
      state.screenLoading = false;
      state.userProfile = null;
      state.cart = [];
      state.cartLength = 0;
      state.orders = [];
    });
    builder.addCase(logoutUserThunk.rejected, (state, action) => {
      state.screenLoading = false;
    });

    // signup google
    builder.addCase(signupUserGoogleThunk.pending, (state, action) => {
      state.authCheck = false;
      state.screenLoading = true;
    });
    builder.addCase(signupUserGoogleThunk.fulfilled, (state, action) => {
      state.userProfile = action.payload?.User;
      state.screenLoading = false;
      state.authCheck = true;
    });
    builder.addCase(signupUserGoogleThunk.rejected, (state, action) => {
      state.authCheck = false;
      state.screenLoading = false;
    });

    // signup fb
    builder.addCase(signupUserFacebookThunk.pending, (state, action) => {
      state.authCheck = false;
      state.screenLoading = true;
    });
    builder.addCase(signupUserFacebookThunk.fulfilled, (state, action) => {
      state.userProfile = action.payload?.User;
      state.screenLoading = false;
      state.authCheck = true;
    });
    builder.addCase(signupUserFacebookThunk.rejected, (state, action) => {
      state.authCheck = false;
      state.screenLoading = false;
    });

    // add to cart
    builder.addCase(addToCartThunk.pending, (state, action) => {});
    builder.addCase(addToCartThunk.fulfilled, (state, action) => {
      state.cartLength = action?.payload?.response?.cartLength;
    });
    builder.addCase(addToCartThunk.rejected, (state, action) => {});

    // get to cart
    builder.addCase(getCartThunk.pending, (state, action) => {
      state.screenLoading = false;
    });
    builder.addCase(getCartThunk.fulfilled, (state, action) => {
      state.cart = action?.payload?.response?.cart;
      state.screenLoading = false;
    });
    builder.addCase(getCartThunk.rejected, (state, action) => {
      state.screenLoading = false;
    });
  },
});

export default userSlice.reducer;
