(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[1019],{

/***/ 2223
(__unused_webpack_module, exports, __webpack_require__) {

"use strict";
var __webpack_unused_export__;

"use client";

var _interopRequireDefault = __webpack_require__(24994);
__webpack_unused_export__ = ({
  value: true
});
exports.A = void 0;
var _createSvgIcon = _interopRequireDefault(__webpack_require__(42032));
var _jsxRuntime = __webpack_require__(74848);
var _default = exports.A = (0, _createSvgIcon.default)( /*#__PURE__*/(0, _jsxRuntime.jsx)("path", {
  d: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7m0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5"
}), 'LocationOn');

/***/ },

/***/ 61451
(__unused_webpack_module, exports, __webpack_require__) {

"use strict";
var __webpack_unused_export__;

'use client';

var _interopRequireDefault = __webpack_require__(24994);
__webpack_unused_export__ = ({
  value: true
});
exports.A = void 0;
var React = _interopRequireWildcard(__webpack_require__(96540));
var _createSvgIcon = _interopRequireDefault(__webpack_require__(42032));
var _jsxRuntime = __webpack_require__(74848);
function _getRequireWildcardCache(e) { if ("function" != typeof WeakMap) return null; var r = new WeakMap(), t = new WeakMap(); return (_getRequireWildcardCache = function (e) { return e ? t : r; })(e); }
function _interopRequireWildcard(e, r) { if (!r && e && e.__esModule) return e; if (null === e || "object" != typeof e && "function" != typeof e) return { default: e }; var t = _getRequireWildcardCache(r); if (t && t.has(e)) return t.get(e); var n = { __proto__: null }, a = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var u in e) if ("default" !== u && Object.prototype.hasOwnProperty.call(e, u)) { var i = a ? Object.getOwnPropertyDescriptor(e, u) : null; i && (i.get || i.set) ? Object.defineProperty(n, u, i) : n[u] = e[u]; } return n.default = e, t && t.set(e, n), n; }
var _default = exports.A = (0, _createSvgIcon.default)( /*#__PURE__*/(0, _jsxRuntime.jsx)("path", {
  d: "M16.75 13.96c.25.13.41.2.46.3.06.11.04.61-.21 1.18-.2.56-1.24 1.1-1.7 1.12-.46.02-.47.36-2.96-.73-2.49-1.09-3.99-3.75-4.11-3.92-.12-.17-.96-1.38-.92-2.61.05-1.22.69-1.8.95-2.04.24-.26.51-.29.68-.26h.47c.15 0 .36-.06.55.45l.69 1.87c.06.13.1.28.01.44l-.27.41-.39.42c-.12.12-.26.25-.12.5.12.26.62 1.09 1.32 1.78.91.88 1.71 1.17 1.95 1.3.24.14.39.12.54-.04l.81-.94c.19-.25.35-.19.58-.11l1.67.88M12 2a10 10 0 0 1 10 10 10 10 0 0 1-10 10c-1.97 0-3.8-.57-5.35-1.55L2 22l1.55-4.65A9.969 9.969 0 0 1 2 12 10 10 0 0 1 12 2m0 2a8 8 0 0 0-8 8c0 1.72.54 3.31 1.46 4.61L4.5 19.5l2.89-.96A7.95 7.95 0 0 0 12 20a8 8 0 0 0 8-8 8 8 0 0 0-8-8z"
}), 'WhatsApp');

/***/ },

/***/ 18470
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  I: () => (/* binding */ DateTimeField)
});

// EXTERNAL MODULE: ./node_modules/@babel/runtime/helpers/esm/extends.js
var esm_extends = __webpack_require__(58168);
// EXTERNAL MODULE: ./node_modules/@babel/runtime/helpers/esm/objectWithoutPropertiesLoose.js
var objectWithoutPropertiesLoose = __webpack_require__(98587);
// EXTERNAL MODULE: ./node_modules/react/index.js
var react = __webpack_require__(96540);
// EXTERNAL MODULE: ./node_modules/@mui/material/TextField/TextField.js + 2 modules
var TextField_TextField = __webpack_require__(844);
// EXTERNAL MODULE: ./node_modules/@mui/material/styles/useThemeProps.js
var useThemeProps = __webpack_require__(3541);
// EXTERNAL MODULE: ./node_modules/@mui/utils/esm/useSlotProps/useSlotProps.js
var useSlotProps = __webpack_require__(79329);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/internals/utils/valueManagers.js
var valueManagers = __webpack_require__(16566);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/internals/hooks/useField/useField.js + 2 modules
var useField = __webpack_require__(61890);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/internals/utils/validation/validateDate.js
var validateDate = __webpack_require__(64741);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/internals/utils/time-utils.js
var time_utils = __webpack_require__(95878);
;// ./node_modules/@mui/x-date-pickers/internals/utils/validation/validateTime.js

const validateTime = ({
  adapter,
  value,
  props
}) => {
  if (value === null) {
    return null;
  }
  const {
    minTime,
    maxTime,
    minutesStep,
    shouldDisableClock,
    shouldDisableTime,
    disableIgnoringDatePartForTimeValidation = false,
    disablePast,
    disableFuture,
    timezone
  } = props;
  const now = adapter.utils.dateWithTimezone(undefined, timezone);
  const isAfter = (0,time_utils/* createIsAfterIgnoreDatePart */.iF)(disableIgnoringDatePartForTimeValidation, adapter.utils);
  switch (true) {
    case !adapter.utils.isValid(value):
      return 'invalidDate';
    case Boolean(minTime && isAfter(minTime, value)):
      return 'minTime';
    case Boolean(maxTime && isAfter(value, maxTime)):
      return 'maxTime';
    case Boolean(disableFuture && adapter.utils.isAfter(value, now)):
      return 'disableFuture';
    case Boolean(disablePast && adapter.utils.isBefore(value, now)):
      return 'disablePast';
    case Boolean(shouldDisableTime && shouldDisableTime(value, 'hours')):
      return 'shouldDisableTime-hours';
    case Boolean(shouldDisableTime && shouldDisableTime(value, 'minutes')):
      return 'shouldDisableTime-minutes';
    case Boolean(shouldDisableTime && shouldDisableTime(value, 'seconds')):
      return 'shouldDisableTime-seconds';
    case Boolean(shouldDisableClock && shouldDisableClock(adapter.utils.getHours(value), 'hours')):
      return 'shouldDisableClock-hours';
    case Boolean(shouldDisableClock && shouldDisableClock(adapter.utils.getMinutes(value), 'minutes')):
      return 'shouldDisableClock-minutes';
    case Boolean(shouldDisableClock && shouldDisableClock(adapter.utils.getSeconds(value), 'seconds')):
      return 'shouldDisableClock-seconds';
    case Boolean(minutesStep && adapter.utils.getMinutes(value) % minutesStep !== 0):
      return 'minutesStep';
    default:
      return null;
  }
};
;// ./node_modules/@mui/x-date-pickers/internals/utils/validation/validateDateTime.js


const validateDateTime = ({
  props,
  value,
  adapter
}) => {
  const dateValidationResult = (0,validateDate/* validateDate */.Z)({
    adapter,
    value,
    props
  });
  if (dateValidationResult !== null) {
    return dateValidationResult;
  }
  return validateTime({
    adapter,
    value,
    props
  });
};
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/internals/utils/date-utils.js
var date_utils = __webpack_require__(23887);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/internals/hooks/useUtils.js + 2 modules
var useUtils = __webpack_require__(69490);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/internals/utils/fields.js
var fields = __webpack_require__(54274);
;// ./node_modules/@mui/x-date-pickers/DateTimeField/useDateTimeField.js







const useDefaultizedDateTimeField = props => {
  var _props$ampm, _props$disablePast, _props$disableFuture, _props$format, _props$minDateTime, _props$maxDateTime, _props$minDateTime2, _props$maxDateTime2;
  const utils = (0,useUtils/* useUtils */.hc)();
  const defaultDates = (0,useUtils/* useDefaultDates */.Yg)();
  const ampm = (_props$ampm = props.ampm) != null ? _props$ampm : utils.is12HourCycleInCurrentLocale();
  const defaultFormat = ampm ? utils.formats.keyboardDateTime12h : utils.formats.keyboardDateTime24h;
  return (0,esm_extends/* default */.A)({}, props, {
    disablePast: (_props$disablePast = props.disablePast) != null ? _props$disablePast : false,
    disableFuture: (_props$disableFuture = props.disableFuture) != null ? _props$disableFuture : false,
    format: (_props$format = props.format) != null ? _props$format : defaultFormat,
    disableIgnoringDatePartForTimeValidation: Boolean(props.minDateTime || props.maxDateTime),
    minDate: (0,date_utils/* applyDefaultDate */.IP)(utils, (_props$minDateTime = props.minDateTime) != null ? _props$minDateTime : props.minDate, defaultDates.minDate),
    maxDate: (0,date_utils/* applyDefaultDate */.IP)(utils, (_props$maxDateTime = props.maxDateTime) != null ? _props$maxDateTime : props.maxDate, defaultDates.maxDate),
    minTime: (_props$minDateTime2 = props.minDateTime) != null ? _props$minDateTime2 : props.minTime,
    maxTime: (_props$maxDateTime2 = props.maxDateTime) != null ? _props$maxDateTime2 : props.maxTime
  });
};
const useDateTimeField = ({
  props: inProps,
  inputRef
}) => {
  const props = useDefaultizedDateTimeField(inProps);
  const {
    forwardedProps,
    internalProps
  } = (0,fields/* splitFieldInternalAndForwardedProps */.D)(props, 'date-time');
  return (0,useField/* useField */.M)({
    inputRef,
    forwardedProps,
    internalProps,
    valueManager: valueManagers/* singleItemValueManager */.W,
    fieldValueManager: valueManagers/* singleItemFieldValueManager */.o,
    validator: validateDateTime,
    valueType: 'date-time'
  });
};
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/hooks/useClearableField.js
var useClearableField = __webpack_require__(57655);
// EXTERNAL MODULE: ./node_modules/react/jsx-runtime.js
var jsx_runtime = __webpack_require__(74848);
;// ./node_modules/@mui/x-date-pickers/DateTimeField/DateTimeField.js


const _excluded = ["components", "componentsProps", "slots", "slotProps", "InputProps", "inputProps"],
  _excluded2 = ["inputRef"],
  _excluded3 = ["ref", "onPaste", "onKeyDown", "inputMode", "readOnly", "clearable", "onClear"];









/**
 * Demos:
 *
 * - [DateTimeField](http://mui.com/x/react-date-pickers/date-time-field/)
 * - [Fields](https://mui.com/x/react-date-pickers/fields/)
 *
 * API:
 *
 * - [DateTimeField API](https://mui.com/x/api/date-pickers/date-time-field/)
 */
const DateTimeField = /*#__PURE__*/react.forwardRef(function DateTimeField(inProps, ref) {
  var _ref, _slots$textField, _slotProps$textField;
  const themeProps = (0,useThemeProps/* default */.A)({
    props: inProps,
    name: 'MuiDateTimeField'
  });
  const {
      components,
      componentsProps,
      slots,
      slotProps,
      InputProps,
      inputProps
    } = themeProps,
    other = (0,objectWithoutPropertiesLoose/* default */.A)(themeProps, _excluded);
  const ownerState = themeProps;
  const TextField = (_ref = (_slots$textField = slots == null ? void 0 : slots.textField) != null ? _slots$textField : components == null ? void 0 : components.TextField) != null ? _ref : TextField_TextField/* default */.A;
  const _useSlotProps = (0,useSlotProps/* default */.A)({
      elementType: TextField,
      externalSlotProps: (_slotProps$textField = slotProps == null ? void 0 : slotProps.textField) != null ? _slotProps$textField : componentsProps == null ? void 0 : componentsProps.textField,
      externalForwardedProps: other,
      ownerState
    }),
    {
      inputRef: externalInputRef
    } = _useSlotProps,
    textFieldProps = (0,objectWithoutPropertiesLoose/* default */.A)(_useSlotProps, _excluded2);

  // TODO: Remove when mui/material-ui#35088 will be merged
  textFieldProps.inputProps = (0,esm_extends/* default */.A)({}, inputProps, textFieldProps.inputProps);
  textFieldProps.InputProps = (0,esm_extends/* default */.A)({}, InputProps, textFieldProps.InputProps);
  const _useDateTimeField = useDateTimeField({
      props: textFieldProps,
      inputRef: externalInputRef
    }),
    {
      ref: inputRef,
      onPaste,
      onKeyDown,
      inputMode,
      readOnly,
      clearable,
      onClear
    } = _useDateTimeField,
    fieldProps = (0,objectWithoutPropertiesLoose/* default */.A)(_useDateTimeField, _excluded3);
  const {
    InputProps: ProcessedInputProps,
    fieldProps: processedFieldProps
  } = (0,useClearableField/* useClearableField */.Z)({
    onClear,
    clearable,
    fieldProps,
    InputProps: fieldProps.InputProps,
    slots,
    slotProps,
    components,
    componentsProps
  });
  return /*#__PURE__*/(0,jsx_runtime.jsx)(TextField, (0,esm_extends/* default */.A)({
    ref: ref
  }, processedFieldProps, {
    InputProps: (0,esm_extends/* default */.A)({}, ProcessedInputProps, {
      readOnly
    }),
    inputProps: (0,esm_extends/* default */.A)({}, fieldProps.inputProps, {
      inputMode,
      onPaste,
      onKeyDown,
      ref: inputRef
    })
  }));
});
 false ? 0 : void 0;


/***/ },

/***/ 51019
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var _Chartview_css__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(55746);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(82022);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(56655);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(14977);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(37636);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(33198);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(64137);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(96627);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(86798);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(70691);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(43884);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(77037);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(46831);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(22477);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(50779);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(29571);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(2071);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(73896);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(58763);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(86531);
/* harmony import */ var _mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(75737);
/* harmony import */ var _mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(48484);
/* harmony import */ var _mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(18470);
/* harmony import */ var _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(601);
/* harmony import */ var _mui_x_date_pickers_internals_demo__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(61087);
/* harmony import */ var _mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(28597);
/* harmony import */ var _mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(16718);
/* harmony import */ var _mui_icons_material_LocationOn__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(2223);
/* harmony import */ var _mui_icons_material_WarningAmber__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(15542);
/* harmony import */ var _mui_icons_material_WhatsApp__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(61451);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(86701);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_38___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_38__);
/* harmony import */ var react_toastify__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(99571);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_40__ = __webpack_require__(71510);
/* harmony import */ var _utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_41__ = __webpack_require__(83017);
/* harmony import */ var _utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_41___default = /*#__PURE__*/__webpack_require__.n(_utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_41__);
/* harmony import */ var _mui_x_charts_PieChart__WEBPACK_IMPORTED_MODULE_42__ = __webpack_require__(17925);
/* harmony import */ var _mui_x_charts_PieChart__WEBPACK_IMPORTED_MODULE_43__ = __webpack_require__(78398);
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
;
















function computeDaysWN(obs) {
  var val = String(obs || '').trim().toUpperCase();
  if (val === 'P') return 1;
  if (val === 'H') return 0.5;
  return 0;
}
function getLubumbashiNowParts() {
  var shifted = new Date(Date.now() + 2 * 60 * 60 * 1000);
  var y = shifted.getUTCFullYear();
  var m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  var d = String(shifted.getUTCDate()).padStart(2, '0');
  return {
    dateKey: "".concat(y, "-").concat(m, "-").concat(d),
    hours: shifted.getUTCHours(),
    minutes: shifted.getUTCMinutes()
  };
}
function isMissedCheckOut(row) {
  if (!row || row.timeOut) return false;
  var obs = String(row.observation || '').trim().toUpperCase();
  if (obs !== 'P' && obs !== 'H') return false;
  var rowDateKey = row.attendanceDate || (row.timeIn ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.timeIn).format('YYYY-MM-DD') : '');
  if (!rowDateKey) return false;
  var nowParts = getLubumbashiNowParts();
  if (rowDateKey < nowParts.dateKey) return true;
  if (rowDateKey === nowParts.dateKey && nowParts.hours >= 17) return true;
  return false;
}
function EmployeeTodayAttendance() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(() => new Date()),
    _useState2 = _slicedToArray(_useState, 2),
    startDate = _useState2[0],
    setStartDate = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState4 = _slicedToArray(_useState3, 2),
    Attendance = _useState4[0],
    setAttendance = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState6 = _slicedToArray(_useState5, 2),
    employees = _useState6[0],
    setEmployees = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState8 = _slicedToArray(_useState7, 2),
    planing = _useState8[0],
    setPlaning = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState0 = _slicedToArray(_useState9, 2),
    observation = _useState0[0],
    setObservation = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState10 = _slicedToArray(_useState1, 2),
    searchText = _useState10[0],
    setSearchText = _useState10[1];

  // Single-row Edit Dialog state
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState12 = _slicedToArray(_useState11, 2),
    editOpen = _useState12[0],
    setEditOpen = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState14 = _slicedToArray(_useState13, 2),
    editingRow = _useState14[0],
    setEditingRow = _useState14[1];
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState16 = _slicedToArray(_useState15, 2),
    editTimeIn = _useState16[0],
    setEditTimeIn = _useState16[1];
  var _useState17 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState18 = _slicedToArray(_useState17, 2),
    editTimeOut = _useState18[0],
    setEditTimeOut = _useState18[1];
  var _useState19 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('P'),
    _useState20 = _slicedToArray(_useState19, 2),
    editObservation = _useState20[0],
    setEditObservation = _useState20[1];
  var _useState21 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState22 = _slicedToArray(_useState21, 2),
    editNote = _useState22[0],
    setEditNote = _useState22[1];
  var _useState23 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState24 = _slicedToArray(_useState23, 2),
    savingEdit = _useState24[0],
    setSavingEdit = _useState24[1];

  // Single-row Add Dialog state
  var _useState25 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState26 = _slicedToArray(_useState25, 2),
    addOpen = _useState26[0],
    setAddOpen = _useState26[1];
  var _useState27 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState28 = _slicedToArray(_useState27, 2),
    addEmployee = _useState28[0],
    setAddEmployee = _useState28[1];
  var _useState29 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(dayjs__WEBPACK_IMPORTED_MODULE_38___default()()),
    _useState30 = _slicedToArray(_useState29, 2),
    addTimeIn = _useState30[0],
    setAddTimeIn = _useState30[1];
  var _useState31 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState32 = _slicedToArray(_useState31, 2),
    addTimeOut = _useState32[0],
    setAddTimeOut = _useState32[1];
  var _useState33 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('P'),
    _useState34 = _slicedToArray(_useState33, 2),
    addObservation = _useState34[0],
    setAddObservation = _useState34[1];
  var _useState35 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState36 = _slicedToArray(_useState35, 2),
    addNote = _useState36[0],
    setAddNote = _useState36[1];
  var _useState37 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState38 = _slicedToArray(_useState37, 2),
    savingAdd = _useState38[0],
    setSavingAdd = _useState38[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var fetchData = /*#__PURE__*/function () {
      var _ref = _asyncToGenerator(function* () {
        try {
          var _resEmp$data, _resAtt$data, _resPlan$data;
          var _yield$Promise$all = yield Promise.all([axios__WEBPACK_IMPORTED_MODULE_37__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_40__/* .ENDPOINT_URL */ .m, "/employee")), axios__WEBPACK_IMPORTED_MODULE_37__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_40__/* .ENDPOINT_URL */ .m, "/employeeattendance")), axios__WEBPACK_IMPORTED_MODULE_37__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_40__/* .ENDPOINT_URL */ .m, "/planing"))]),
            _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 3),
            resEmp = _yield$Promise$all2[0],
            resAtt = _yield$Promise$all2[1],
            resPlan = _yield$Promise$all2[2];
          var allEmps = Array.isArray((_resEmp$data = resEmp.data) === null || _resEmp$data === void 0 ? void 0 : _resEmp$data.data) ? resEmp.data.data : [];
          var factoryIds = allEmps.filter(emp => String(emp.department || '').toUpperCase() === 'FACTORY').map(emp => emp._id);
          var nonFactoryEmps = allEmps.filter(emp => (0,_utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_41__.isActiveEmployee)(emp) && String(emp.department || '').toUpperCase() !== 'FACTORY');
          var nonFactoryAttendance = (((_resAtt$data = resAtt.data) === null || _resAtt$data === void 0 ? void 0 : _resAtt$data.data) || []).filter(att => !factoryIds.includes(att.id));
          var nonFactoryPlaning = (((_resPlan$data = resPlan.data) === null || _resPlan$data === void 0 ? void 0 : _resPlan$data.data) || []).filter(plan => !factoryIds.includes(plan.employeeID));
          setEmployees(nonFactoryEmps);
          setAttendance(nonFactoryAttendance);
          setPlaning(nonFactoryPlaning);
        } catch (error) {
          console.error('Error fetching attendance data:', error);
        }
      });
      return function fetchData() {
        return _ref.apply(this, arguments);
      };
    }();
    fetchData();
  }, []);
  var selectedISO = dayjs__WEBPACK_IMPORTED_MODULE_38___default()(startDate).format('YYYY-MM-DD');

  // Rule 211: Filter by timeIn date (or attendanceDate) ONLY — never drop rows where timeOut is null!
  var filterAttendance = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    return Attendance.filter(row => {
      var rowISO = row.attendanceDate || (row.timeIn ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.timeIn).format('YYYY-MM-DD') : '');
      return rowISO === selectedISO;
    });
  }, [Attendance, selectedISO]);
  var filterPlaning = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    return planing.filter(row => dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.planingDate).format('YYYY-MM-DD') === selectedISO);
  }, [planing, selectedISO]);
  var todayP = filterAttendance.filter(row => row.observation === 'P');
  var todayA = filterAttendance.filter(row => row.observation === 'A');
  var todayS = filterAttendance.filter(row => row.observation === 'S');
  var todayH = filterAttendance.filter(row => row.observation === 'H');
  var todayST = filterAttendance.filter(row => row.observation === 'Stopped');
  var data = [{
    id: 1,
    label: 'Present',
    Ob: 'P',
    value: todayP.length
  }, {
    id: 2,
    label: 'Absent',
    Ob: 'A',
    value: todayA.length
  }, {
    id: 3,
    label: 'Suspended',
    Ob: 'S',
    value: todayS.length
  }, {
    id: 4,
    label: 'Half Day',
    Ob: 'H',
    value: todayH.length
  }, {
    id: 5,
    label: 'Stopped',
    Ob: 'Stopped',
    value: todayST.length
  }];
  var onClickAttendance = (e, b) => {
    var picked = data[b.dataIndex];
    if (!picked) return;
    setObservation(prev => prev === picked.Ob ? '' : picked.Ob);
  };
  var newArray = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    var list = observation !== '' ? filterAttendance.filter(row => row.observation === observation) : filterAttendance;
    if (searchText.trim() !== '') {
      var q = searchText.trim().toLowerCase();
      list = list.filter(row => (row.name ? String(row.name).toLowerCase().includes(q) : false) || (row.note ? String(row.note).toLowerCase().includes(q) : false));
    }
    return list;
  }, [filterAttendance, observation, searchText]);
  var availableEmployeesForAdd = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    var existingIds = new Set(filterAttendance.map(r => String(r.id || '')));
    return employees.filter(e => !existingIds.has(String(e._id)));
  }, [employees, filterAttendance]);
  var handleOpenEdit = row => {
    setEditingRow(row);
    setEditTimeIn(row.timeIn ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.timeIn) : dayjs__WEBPACK_IMPORTED_MODULE_38___default()(startDate));
    setEditTimeOut(row.timeOut ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.timeOut) : null);
    setEditObservation(row.observation || 'P');
    setEditNote(row.note || '');
    setEditOpen(true);
  };
  var handleSaveEdit = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(function* () {
      if (!(editingRow !== null && editingRow !== void 0 && editingRow._id)) return;
      setSavingEdit(true);
      try {
        var _res$data;
        var payload = {
          timeIn: editTimeIn && dayjs__WEBPACK_IMPORTED_MODULE_38___default()(editTimeIn).isValid() ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(editTimeIn).toDate() : editingRow.timeIn,
          timeOut: editTimeOut && dayjs__WEBPACK_IMPORTED_MODULE_38___default()(editTimeOut).isValid() ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(editTimeOut).toDate() : null,
          observation: editObservation,
          daysWN: computeDaysWN(editObservation),
          note: editNote
        };
        var res = yield axios__WEBPACK_IMPORTED_MODULE_37__/* ["default"] */ .A.put("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_40__/* .ENDPOINT_URL */ .m, "/update-employeeattendance/").concat(editingRow._id), payload);
        var updatedDoc = (res === null || res === void 0 || (_res$data = res.data) === null || _res$data === void 0 ? void 0 : _res$data.data) || _objectSpread(_objectSpread({}, editingRow), payload);
        setAttendance(prev => prev.map(item => item._id === editingRow._id ? updatedDoc : item));
        react_toastify__WEBPACK_IMPORTED_MODULE_39__/* .toast */ .oR.success("Updated attendance for ".concat(editingRow.name, "."));
        setEditOpen(false);
        setEditingRow(null);
      } catch (err) {
        var _err$response;
        react_toastify__WEBPACK_IMPORTED_MODULE_39__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response = err.response) === null || _err$response === void 0 || (_err$response = _err$response.data) === null || _err$response === void 0 ? void 0 : _err$response.message) || 'Failed to update attendance record.');
      } finally {
        setSavingEdit(false);
      }
    });
    return function handleSaveEdit() {
      return _ref2.apply(this, arguments);
    };
  }();
  var handleOpenAdd = () => {
    var baseDay = dayjs__WEBPACK_IMPORTED_MODULE_38___default()(startDate);
    setAddEmployee(null);
    setAddTimeIn(baseDay.hour(8).minute(0).second(0));
    setAddTimeOut(null);
    setAddObservation('P');
    setAddNote('');
    setAddOpen(true);
  };
  var handleSaveAdd = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(function* () {
      if (!(addEmployee !== null && addEmployee !== void 0 && addEmployee._id)) {
        react_toastify__WEBPACK_IMPORTED_MODULE_39__/* .toast */ .oR.error('Please select an active employee.');
        return;
      }
      setSavingAdd(true);
      try {
        var _res$data2;
        var selectedBranch = localStorage.getItem('selectedBranch');
        var branchId = selectedBranch && selectedBranch !== 'ALL' ? selectedBranch : addEmployee.branchId || 'HQ';
        var payload = {
          id: addEmployee._id,
          name: addEmployee.employeeName,
          timeIn: addTimeIn && dayjs__WEBPACK_IMPORTED_MODULE_38___default()(addTimeIn).isValid() ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(addTimeIn).toDate() : new Date(startDate),
          timeOut: addTimeOut && dayjs__WEBPACK_IMPORTED_MODULE_38___default()(addTimeOut).isValid() ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(addTimeOut).toDate() : null,
          observation: addObservation,
          daysWN: computeDaysWN(addObservation),
          note: addNote,
          branchId,
          checkInMethod: 'HR_MANUAL'
        };
        var res = yield axios__WEBPACK_IMPORTED_MODULE_37__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_40__/* .ENDPOINT_URL */ .m, "/create-employeeattendance"), payload);
        var created = res === null || res === void 0 || (_res$data2 = res.data) === null || _res$data2 === void 0 ? void 0 : _res$data2.data;
        if (created) {
          setAttendance(prev => [created, ...prev]);
        }
        react_toastify__WEBPACK_IMPORTED_MODULE_39__/* .toast */ .oR.success("Added attendance for ".concat(addEmployee.employeeName, "."));
        setAddOpen(false);
      } catch (err) {
        var _err$response2;
        react_toastify__WEBPACK_IMPORTED_MODULE_39__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response2 = err.response) === null || _err$response2 === void 0 || (_err$response2 = _err$response2.data) === null || _err$response2 === void 0 ? void 0 : _err$response2.message) || 'Failed to add attendance record.');
      } finally {
        setSavingAdd(false);
      }
    });
    return function handleSaveAdd() {
      return _ref3.apply(this, arguments);
    };
  }();
  var renderSourceBadge = row => {
    var method = row.checkInMethod || 'HR_MANUAL';
    var geo = row.checkInGeo;
    var hasCoords = geo && Number.isFinite(Number(geo.lat)) && Number.isFinite(Number(geo.lng)) && geo.lat !== null && geo.lng !== null;
    var mapsUrl = hasCoords ? "https://www.google.com/maps?q=".concat(geo.lat, ",").concat(geo.lng) : null;
    var label = 'HR Manual';
    var color = 'default';
    if (method === 'SELF_QR_GPS') {
      label = (geo === null || geo === void 0 ? void 0 : geo.distanceMeters) !== null && (geo === null || geo === void 0 ? void 0 : geo.distanceMeters) !== undefined ? "QR+GPS (".concat(Math.round(geo.distanceMeters), "m)") : 'QR + GPS';
      color = 'success';
    } else if (method === 'SELF_REMOTE_FIELD') {
      label = 'Remote Field';
      color = 'secondary';
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A, {
      sx: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A, {
      label: label,
      size: "small",
      color: color,
      variant: method === 'HR_MANUAL' ? 'outlined' : 'filled',
      sx: {
        fontSize: '0.7rem',
        fontWeight: 600
      }
    }), mapsUrl && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
      title: "View GPS Pin (".concat(Number(geo.lat).toFixed(5), ", ").concat(Number(geo.lng).toFixed(5), ")")
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
      size: "small",
      component: "a",
      href: mapsUrl,
      target: "_blank",
      rel: "noopener noreferrer",
      sx: {
        p: 0.3,
        color: '#0284c7'
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_LocationOn__WEBPACK_IMPORTED_MODULE_34__/* ["default"] */ .A, {
      sx: {
        fontSize: 16
      }
    }))));
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("section", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '12px'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_27__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_30__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_internals_demo__WEBPACK_IMPORTED_MODULE_31__/* .DemoContainer */ .j, {
    components: ['DatePicker']
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_28__/* .DatePicker */ .l, {
    required: true,
    name: "startDate",
    label: "Attendance Date",
    value: dayjs__WEBPACK_IMPORTED_MODULE_38___default()(startDate),
    onChange: date => date && setStartDate(date),
    format: "DD/MM/YYYY"
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    size: "small",
    label: "Search Employee",
    value: searchText,
    onChange: e => setSearchText(e.target.value),
    sx: {
      minWidth: 200,
      bgcolor: 'white'
    }
  }), observation && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A, {
    label: "Filter: ".concat(observation),
    onDelete: () => setObservation(''),
    color: "primary",
    size: "small"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    variant: "contained",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_33__/* ["default"] */ .A, null),
    onClick: handleOpenAdd,
    sx: {
      bgcolor: '#30368a',
      '&:hover': {
        bgcolor: '#202a5a'
      },
      textTransform: 'none',
      fontWeight: 700
    }
  }, "Add Employee Attendance")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_charts_PieChart__WEBPACK_IMPORTED_MODULE_42__/* .PieChart */ .r, {
    series: [{
      arcLabel: item => "".concat(item.label, "(").concat(item.value, ")"),
      arcLabelMinAngle: 35,
      highlightScope: {
        faded: 'global',
        highlighted: 'item'
      },
      faded: {
        innerRadius: 30,
        additionalRadius: -30,
        color: 'gray'
      },
      data
    }],
    width: 450,
    height: 220,
    onItemClick: (e, b) => onClickAttendance(e, b),
    sx: {
      ["& .".concat(_mui_x_charts_PieChart__WEBPACK_IMPORTED_MODULE_43__/* .pieArcLabelClasses */ .hM.root)]: {
        fill: 'white',
        fontWeight: 'bold'
      }
    }
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("br", null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    component: _mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A,
    sx: {
      maxHeight: '540px'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    style: {
      backgroundColor: 'white'
    },
    "aria-label": "today attendance table",
    stickyHeader: true,
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    sx: {
      fontWeight: 700
    }
  }, "#"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    align: "left",
    sx: {
      fontWeight: 700
    }
  }, "Employee Name"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    align: "center",
    sx: {
      fontWeight: 700
    }
  }, "Time In"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    align: "center",
    sx: {
      fontWeight: 700
    }
  }, "Time Out"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    align: "center",
    sx: {
      fontWeight: 700
    }
  }, "Observation"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    align: "center",
    sx: {
      fontWeight: 700
    }
  }, "Source / GPS"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    align: "center",
    sx: {
      fontWeight: 700
    }
  }, "Assignment"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    align: "left",
    sx: {
      fontWeight: 700
    }
  }, "Note"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    align: "center",
    sx: {
      fontWeight: 700
    }
  }, "Edit"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, null, newArray === null || newArray === void 0 ? void 0 : newArray.map((row, i) => {
    var related = filterPlaning.length !== 0 ? filterPlaning.find(row1 => row1.employeeID === row.id) : null;
    var missedOut = isMissedCheckOut(row);
    var timeInFormatted = row.timeIn && dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.timeIn).isValid() ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.timeIn).format('HH:mm') : '—';
    var timeOutFormatted = row.timeOut && dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.timeOut).isValid() ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.timeOut).format('HH:mm') : null;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
      key: row._id || "".concat(row.id, "-").concat(i),
      hover: true,
      sx: {
        '&:last-child td, &:last-child th': {
          border: 0
        }
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      component: "th",
      scope: "row"
    }, i + 1), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      align: "left",
      sx: {
        fontWeight: 600
      }
    }, row.name), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      align: "center"
    }, timeInFormatted), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      align: "center"
    }, timeOutFormatted ? timeOutFormatted : missedOut ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A, {
      sx: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A, {
      icon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_WarningAmber__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .A, {
        sx: {
          fontSize: 15
        }
      }),
      label: "MISSED CHECK-OUT",
      size: "small",
      sx: {
        bgcolor: '#fff7ed',
        color: '#c2410c',
        border: '1px solid #fb923c',
        fontWeight: 700,
        fontSize: '0.68rem'
      }
    }), row.checkOutReminderSentAt && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
      title: "Zayn WhatsApp reminder sent at ".concat(dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.checkOutReminderSentAt).format('HH:mm'))
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_WhatsApp__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .A, {
      sx: {
        fontSize: 15,
        color: '#16a34a'
      }
    }))) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A, {
      sx: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A, {
      label: row.observation === 'P' || row.observation === 'H' ? 'Working...' : '—',
      size: "small",
      variant: "outlined",
      color: row.observation === 'P' || row.observation === 'H' ? 'info' : 'default',
      sx: {
        fontSize: '0.7rem',
        fontWeight: 600
      }
    }), row.checkOutReminderSentAt && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
      title: "Zayn WhatsApp reminder sent at ".concat(dayjs__WEBPACK_IMPORTED_MODULE_38___default()(row.checkOutReminderSentAt).format('HH:mm'))
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_WhatsApp__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .A, {
      sx: {
        fontSize: 15,
        color: '#16a34a'
      }
    })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      align: "center"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A, {
      label: row.observation || '—',
      size: "small",
      color: row.observation === 'P' ? 'success' : row.observation === 'H' ? 'info' : row.observation === 'A' ? 'error' : 'default',
      sx: {
        fontWeight: 700,
        minWidth: 36
      }
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      align: "center"
    }, renderSourceBadge(row)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      align: "center"
    }, related ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
      style: {
        color: 'green',
        fontWeight: 600
      }
    }, "Assigned") : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
      style: {
        color: '#dc2626'
      }
    }, "UnAssigned")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      align: "left"
    }, row.note || ''), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      align: "center"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
      title: "Edit this employee's attendance"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
      size: "small",
      color: "primary",
      onClick: () => handleOpenEdit(row)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_32__/* ["default"] */ .A, {
      fontSize: "small"
    })))));
  }), newArray.length === 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    colSpan: 9,
    align: "center",
    sx: {
      py: 4,
      color: '#64748b'
    }
  }, "No attendance records for ", dayjs__WEBPACK_IMPORTED_MODULE_38___default()(startDate).format('DD/MM/YYYY'), ". Click \u201CAdd Employee Attendance\u201D to record an employee."))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    disableEnforceFocus: true,
    disableRestoreFocus: true,
    open: editOpen,
    onClose: () => setEditOpen(false),
    maxWidth: "sm",
    fullWidth: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#30368a',
      color: 'white',
      fontWeight: 700
    }
  }, "Edit Attendance \u2014 ", (editingRow === null || editingRow === void 0 ? void 0 : editingRow.name) || ''), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      pt: 2.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2,
    sx: {
      mt: 0.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_27__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_30__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_29__/* .DateTimeField */ .I, {
    fullWidth: true,
    label: "Time In",
    format: "DD/MM/YYYY HH:mm",
    value: editTimeIn,
    onChange: val => setEditTimeIn(val)
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_27__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_30__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_29__/* .DateTimeField */ .I, {
    fullWidth: true,
    label: "Time Out (Optional)",
    format: "DD/MM/YYYY HH:mm",
    value: editTimeOut,
    onChange: val => setEditTimeOut(val)
  })), editTimeOut && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    size: "small",
    color: "warning",
    onClick: () => setEditTimeOut(null),
    sx: {
      mt: 0.5,
      textTransform: 'none'
    }
  }, "Clear Time Out")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, null, "Observation"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
    value: editObservation,
    label: "Observation",
    onChange: e => setEditObservation(e.target.value)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "P"
  }, "Present (P) \u2014 1.0 day"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "H"
  }, "Half Day (H) \u2014 0.5 day"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "A"
  }, "Absent (A) \u2014 0 days"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "S"
  }, "Suspended (S) \u2014 0 days"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "PH"
  }, "Public Holiday (PH) \u2014 0 days"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "Stopped"
  }, "Stopped \u2014 0 days"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "#"
  }, "# \u2014 0 days")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6,
    sx: {
      display: 'flex',
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A, {
    label: "Payroll Credit: ".concat(computeDaysWN(editObservation), " day(s)"),
    color: "primary",
    variant: "outlined",
    sx: {
      fontWeight: 700
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "HR Note",
    multiline: true,
    rows: 2,
    value: editNote,
    onChange: e => setEditNote(e.target.value)
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      px: 3,
      py: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    onClick: () => setEditOpen(false),
    sx: {
      textTransform: 'none'
    }
  }, "Cancel"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    variant: "contained",
    onClick: handleSaveEdit,
    disabled: savingEdit,
    sx: {
      bgcolor: '#30368a',
      textTransform: 'none',
      fontWeight: 700
    }
  }, savingEdit ? 'Saving...' : 'Save Changes'))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    disableEnforceFocus: true,
    disableRestoreFocus: true,
    open: addOpen,
    onClose: () => setAddOpen(false),
    maxWidth: "sm",
    fullWidth: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#30368a',
      color: 'white',
      fontWeight: 700
    }
  }, "Add Single Employee Attendance (", dayjs__WEBPACK_IMPORTED_MODULE_38___default()(startDate).format('DD/MM/YYYY'), ")"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      pt: 2.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2,
    sx: {
      mt: 0.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, {
    options: availableEmployeesForAdd,
    getOptionLabel: opt => opt !== null && opt !== void 0 && opt.employeeName ? "".concat(opt.employeeName, " (").concat(opt.department || 'Staff', ")") : '',
    value: addEmployee,
    onChange: (e, val) => setAddEmployee(val),
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, _extends({}, params, {
      size: "small",
      label: "Select Active Employee",
      required: true
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_27__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_30__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_29__/* .DateTimeField */ .I, {
    fullWidth: true,
    label: "Time In",
    format: "DD/MM/YYYY HH:mm",
    value: addTimeIn,
    onChange: val => setAddTimeIn(val)
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_27__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_30__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers__WEBPACK_IMPORTED_MODULE_29__/* .DateTimeField */ .I, {
    fullWidth: true,
    label: "Time Out (Optional)",
    format: "DD/MM/YYYY HH:mm",
    value: addTimeOut,
    onChange: val => setAddTimeOut(val)
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, null, "Observation"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
    value: addObservation,
    label: "Observation",
    onChange: e => setAddObservation(e.target.value)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "P"
  }, "Present (P) \u2014 1.0 day"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "H"
  }, "Half Day (H) \u2014 0.5 day"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "A"
  }, "Absent (A) \u2014 0 days"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "S"
  }, "Suspended (S) \u2014 0 days"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "PH"
  }, "Public Holiday (PH) \u2014 0 days"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "Stopped"
  }, "Stopped \u2014 0 days"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    value: "#"
  }, "# \u2014 0 days")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6,
    sx: {
      display: 'flex',
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A, {
    label: "Payroll Credit: ".concat(computeDaysWN(addObservation), " day(s)"),
    color: "primary",
    variant: "outlined",
    sx: {
      fontWeight: 700
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Note",
    multiline: true,
    rows: 2,
    value: addNote,
    onChange: e => setAddNote(e.target.value)
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      px: 3,
      py: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    onClick: () => setAddOpen(false),
    sx: {
      textTransform: 'none'
    }
  }, "Cancel"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    variant: "contained",
    onClick: handleSaveAdd,
    disabled: savingAdd,
    sx: {
      bgcolor: '#30368a',
      textTransform: 'none',
      fontWeight: 700
    }
  }, savingAdd ? 'Saving...' : 'Save Attendance'))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (EmployeeTodayAttendance);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 83017
(module) {

/**
 * Canonical active-employee status helpers across all frontend dropdowns & pickers (Rule 203).
 *
 * Strictly includes ONLY employees with status === 'EMPLOYED' (case-insensitive).
 * Completely excludes RESIGN, FIRED, SUSPENDED, or blank/missing statuses.
 *
 * For Edit forms, pass currently saved employee ID(s)/name(s) via `preserveIdentifiers`
 * so historical records assigned to a now-resigned/fired employee remain editable without
 * losing their saved value.
 */

function normalizeEmpToken(val) {
  if (val === null || val === undefined) return '';
  return String(val).trim().toUpperCase();
}

/**
 * Returns true ONLY when the employee's status is strictly EMPLOYED (case-insensitive).
 */
function isActiveEmployee(emp) {
  if (!emp || typeof emp !== 'object') return false;
  var status = normalizeEmpToken(emp.status || emp.Status);
  return status === 'EMPLOYED';
}

/**
 * Returns true when `emp` matches any preserved ID or name token (used on Edit forms).
 */
function matchesPreservedEmployee(emp, preserveSet) {
  if (!emp || !preserveSet || preserveSet.size === 0) return false;
  var idToken = normalizeEmpToken(emp._id || emp.id || emp.idRow);
  var nameToken = normalizeEmpToken(emp.employeeName || emp.employee || emp.name);
  var codeToken = normalizeEmpToken(emp.employeeId);
  return idToken && preserveSet.has(idToken) || nameToken && preserveSet.has(nameToken) || codeToken && preserveSet.has(codeToken);
}

/**
 * Filters an employee list to strictly EMPLOYED employees.
 * Optional `preserveIdentifiers` (array or single string/ID) keeps an already-assigned
 * historical employee visible in Edit forms only.
 */
function filterActiveEmployees(list) {
  var preserveIdentifiers = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : [];
  if (!Array.isArray(list)) return [];
  var rawPreserved = Array.isArray(preserveIdentifiers) ? preserveIdentifiers : [preserveIdentifiers];
  var preserveSet = new Set(rawPreserved.map(normalizeEmpToken).filter(Boolean));
  return list.filter(emp => isActiveEmployee(emp) || matchesPreservedEmployee(emp, preserveSet));
}

/**
 * Strictly active (EMPLOYED) technician check (Rule 27 + Rule 203).
 * When `preserveIdentifiers` is supplied (Edit forms), keeps the already-assigned technician
 * visible even if they later resigned or were fired.
 */
function isActiveTechnician(emp) {
  var preserveIdentifiers = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : [];
  if (!emp || typeof emp !== 'object') return false;
  var rawPreserved = Array.isArray(preserveIdentifiers) ? preserveIdentifiers : [preserveIdentifiers];
  var preserveSet = new Set(rawPreserved.map(normalizeEmpToken).filter(Boolean));
  if (matchesPreservedEmployee(emp, preserveSet)) return true;
  if (!isActiveEmployee(emp)) return false;
  var dept = normalizeEmpToken(emp.department);
  var role = normalizeEmpToken(emp.employeeRole || emp.role || emp.Grade);
  return dept === 'TECHNICIAN' || dept === 'TECHNICIEN' || dept.includes('TECH') || role.includes('TECH');
}
module.exports = {
  isActiveEmployee,
  filterActiveEmployees,
  isActiveTechnician
};

/***/ }

}]);