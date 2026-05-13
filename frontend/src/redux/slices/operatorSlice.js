import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import operatorService from '../../services/operatorService';
import { getApiError } from '../../services/api';

const makeThunk = (type, call) => createAsyncThunk(type, async (payload, { rejectWithValue }) => {
  try {
    return await call(payload);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const listFrom = (payload) => payload?.content || (Array.isArray(payload) ? payload : []);

export const fetchOperators = makeThunk('operator/fetchOperators', (params = {}) => operatorService.list(params));
export const searchOperators = makeThunk('operator/searchOperators', operatorService.search);
export const fetchAllPlans = makeThunk('operator/fetchAllPlans', (params = {}) => operatorService.plans(params));
export const fetchPlansByOperator = makeThunk('operator/fetchPlansByOperator', ({ operatorId, params = {} }) => (
  operatorService.plansByOperator(operatorId, params).then((plans) => ({ operatorId, plans }))
));
export const addOperator = makeThunk('operator/addOperator', operatorService.add);
export const updateOperator = makeThunk('operator/updateOperator', ({ id, body }) => operatorService.update(id, body));
export const activateOperator = makeThunk('operator/activateOperator', operatorService.activate);
export const deactivateOperator = makeThunk('operator/deactivateOperator', operatorService.deactivate);
export const deleteOperator = makeThunk('operator/deleteOperator', operatorService.delete);
export const addPlan = makeThunk('operator/addPlan', ({ operatorId, body }) => operatorService.addPlan(operatorId, body));
export const updatePlan = makeThunk('operator/updatePlan', ({ planId, body }) => operatorService.updatePlan(planId, body));
export const deletePlan = makeThunk('operator/deletePlan', operatorService.deletePlan);

const operatorSlice = createSlice({
  name: 'operator',
  initialState: {
    operators: [],
    plans: [],
    plansByOperator: {},
    page: null,
    status: 'idle',
    plansStatus: 'idle',
    mutationStatus: 'idle',
    error: null,
  },
  reducers: {
    clearOperatorError: (state) => {
      state.error = null;
      state.mutationStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOperators.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchOperators.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.operators = listFrom(action.payload);
        state.page = action.payload;
      })
      .addCase(searchOperators.fulfilled, (state, action) => {
        state.operators = listFrom(action.payload);
        state.page = action.payload;
      })
      .addCase(fetchOperators.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchAllPlans.pending, (state) => {
        state.plansStatus = 'loading';
      })
      .addCase(fetchAllPlans.fulfilled, (state, action) => {
        state.plansStatus = 'succeeded';
        state.plans = listFrom(action.payload);
      })
      .addCase(fetchPlansByOperator.pending, (state) => {
        state.plansStatus = 'loading';
      })
      .addCase(fetchPlansByOperator.fulfilled, (state, action) => {
        state.plansStatus = 'succeeded';
        state.plansByOperator[action.payload.operatorId] = listFrom(action.payload.plans);
      })
      .addCase(fetchPlansByOperator.rejected, (state, action) => {
        state.plansStatus = 'failed';
        state.error = action.payload;
      });

    [addOperator, updateOperator, activateOperator, deactivateOperator, deleteOperator, addPlan, updatePlan, deletePlan].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.mutationStatus = 'loading';
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state) => {
          state.mutationStatus = 'succeeded';
        })
        .addCase(thunk.rejected, (state, action) => {
          state.mutationStatus = 'failed';
          state.error = action.payload;
        });
    });
  },
});

export const { clearOperatorError } = operatorSlice.actions;
export default operatorSlice.reducer;
