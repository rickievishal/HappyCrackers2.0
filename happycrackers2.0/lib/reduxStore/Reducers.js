import { createSlice } from "@reduxjs/toolkit";

const updateTotalItems = (state) => {
    state.totalItems = state.cartItems.reduce((total, item) => total + item.quantity, 0);
};

const cartSlice = createSlice({
    name: "CartDetails",
    initialState: {
        cartItems: [],
        totalItems: 0
    },
    reducers: {
        addToCart: (state, action) => {
            const product = { ...action.payload };
            if (!product.productId) {
                updateTotalItems(state);
                return;
            }
            const existingItem = state.cartItems.find((p) => p.productId === product.productId);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                product.quantity = 1;
                state.cartItems.push(product);
            }
            updateTotalItems(state);
        },

       decrementQuantity: (state, action) => {
            const item = state.cartItems.find(p => p.productId === action.payload.productId);
            if (item && item.quantity > 1) {
                item.quantity -= 1;
            }
            updateTotalItems(state);
        },


        removeFromCart: (state, action) => {
            // Find the product to remove
            const item = state.cartItems.find(p => p.productId === action.payload.productId);

            if (item) {
                // Remove the product completely from cartItems
                state.cartItems = state.cartItems.filter(p => p.productId !== action.payload.productId);

            }
            updateTotalItems(state);
        },
        incrementQuantity: (state, action) => {
            const item = state.cartItems.find(p => p.productId === action.payload.productId);
            if (item) {
                item.quantity += 1;
            }
            updateTotalItems(state);
        },
        clearCart: (state) => {
            state.cartItems = [];
            updateTotalItems(state);
        }
    }
});


export const { addToCart, decrementQuantity, removeFromCart, incrementQuantity, clearCart } = cartSlice.actions;


export default cartSlice.reducer;
