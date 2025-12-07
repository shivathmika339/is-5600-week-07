import React, { useReducer, useContext } from 'react'

// Initialize the context
const CartContext = React.createContext()

// Define the default state
const initialState = {
  itemsById: {}, // keyed by product._id
  allItems: [],  // array of _id
}

// Define reducer actions
const ADD_ITEM = 'ADD_ITEM'
const REMOVE_ITEM = 'REMOVE_ITEM'
const UPDATE_ITEM_QUANTITY = 'UPDATE_ITEM_QUANTITY'

// Define the reducer
const cartReducer = (state, action) => {
  const { payload } = action;

  switch (action.type) {
    case ADD_ITEM: {
      const id = payload._id;
      const existing = state.itemsById[id];
      const newQuantity = existing ? existing.quantity + 1 : 1;

      return {
        ...state,
        itemsById: {
          ...state.itemsById,
          [id]: {
            ...payload,
            _id: id,
            quantity: newQuantity,
          },
        },
        allItems: Array.from(new Set([...state.allItems, id])),
      };
    }

    case REMOVE_ITEM: {
      const idToRemove = payload._id;
      const newItemsById = Object.entries(state.itemsById)
        .filter(([key]) => key !== idToRemove)
        .reduce((obj, [key, value]) => {
          obj[key] = value
          return obj
        }, {});

      return {
        ...state,
        itemsById: newItemsById,
        allItems: state.allItems.filter((itemId) => itemId !== idToRemove),
      };
    }

    case UPDATE_ITEM_QUANTITY: {
      // payload should be { id, quantity } where quantity is the new absolute value
      const { id, quantity } = payload;
      // If quantity <= 0 -> remove the item
      if (quantity <= 0) {
        const newItems = Object.entries(state.itemsById)
          .filter(([key]) => key !== id)
          .reduce((obj, [key, value]) => {
            obj[key] = value;
            return obj;
          }, {});
        return {
          ...state,
          itemsById: newItems,
          allItems: state.allItems.filter(itemId => itemId !== id),
        };
      }

      // If item doesn't exist yet, we need a minimum product shape — the caller should have added it first.
      const existing = state.itemsById[id] ?? { _id: id, quantity: 0 };

      return {
        ...state,
        itemsById: {
          ...state.itemsById,
          [id]: {
            ...existing,
            quantity: quantity,
          },
        },
        allItems: Array.from(new Set([...state.allItems, id])),
      };
    }

    default:
      return state
  }
}

// Define the provider
const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  // Remove an item from the cart
  const removeFromCart = (product) => {
    const id = product._id ?? product.id;
    dispatch({ type: REMOVE_ITEM, payload: { _id: id } })
  }

  // Add an item to the cart
  const addToCart = (product) => {
    const normalized = { ...product, _id: product._id ?? product.id };
    dispatch({ type: ADD_ITEM, payload: normalized })
  }

  // Update the quantity of an item in the cart (sets absolute quantity)
  const updateItemQuantity = (productId, quantity) => {
    // productId expected to be the _id
    // quantity is the new absolute value (number)
    dispatch({ type: UPDATE_ITEM_QUANTITY, payload: { id: productId, quantity } })
  }

  // Get the total price of all items in the cart
  const getCartTotal = () => {
    return state.allItems.reduce((acc, id) => {
      const item = state.itemsById[id];
      if (!item) return acc;
      const price = Number(item.price ?? 0);
      const qty = Number(item.quantity ?? 0);
      return acc + price * qty;
    }, 0);
  }

  const getCartItems = () => {
    return state.allItems.map((itemId) => state.itemsById[itemId]) ?? [];
  }

  return (
    <CartContext.Provider
      value={{
        cartItems: getCartItems(),
        addToCart,
        updateItemQuantity,
        removeFromCart,
        getCartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

const useCart = () => useContext(CartContext)

export { CartProvider, useCart }
