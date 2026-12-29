"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[9971],{

/***/ 98984
(__unused_webpack_module, exports, __webpack_require__) {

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
  d: "M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3m3-10H5V5h10z"
}), 'Save');

/***/ },

/***/ 69971
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var _component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(13045);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(13561);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(32005);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(47767);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(86701);
/* harmony import */ var _utils_apiCache__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(46986);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(14519);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(89828);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(8532);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(88248);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(49799);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(73896);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(36632);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(33198);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(64137);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(96627);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(86798);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(70691);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(43884);
/* harmony import */ var _mui_x_date_pickers_LocalizationProvider__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(75737);
/* harmony import */ var _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(601);
/* harmony import */ var _mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(48484);
/* harmony import */ var _mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(62274);
/* harmony import */ var _NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(95236);
/* harmony import */ var _MessageAdminView__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(83818);
/* harmony import */ var _component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(40301);
/* harmony import */ var _mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(98984);
/* harmony import */ var _mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(67034);
/* harmony import */ var _mui_icons_material_Search__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(64745);
/* harmony import */ var _mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(28597);
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(11848);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(71510);
/* harmony import */ var react_toastify__WEBPACK_IMPORTED_MODULE_40__ = __webpack_require__(99571);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_41__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_41___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_41__);
/* harmony import */ var dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_42__ = __webpack_require__(90445);
/* harmony import */ var dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_42___default = /*#__PURE__*/__webpack_require__.n(dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_42__);
/* harmony import */ var _utils_nonBlockingDialog__WEBPACK_IMPORTED_MODULE_43__ = __webpack_require__(46542);
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
;



























dayjs__WEBPACK_IMPORTED_MODULE_41___default().extend((dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_42___default()));

// Global helper to parse dates robustly across formats
var parseDate = d => {
  if (!d) return dayjs__WEBPACK_IMPORTED_MODULE_41___default()(null);
  if (typeof d === 'string') {
    var formats = ['YYYY-MM-DD', 'DD/MM/YYYY', 'D/M/YYYY', 'DD-MM-YYYY', 'DD/MM/YY', 'D/M/YY', 'YYYY-MM-DDTHH:mm:ss.SSSZ'];
    var parsed = dayjs__WEBPACK_IMPORTED_MODULE_41___default()(d, formats, true);
    if (!parsed.isValid()) parsed = dayjs__WEBPACK_IMPORTED_MODULE_41___default()(d); // Fallback to native
    return parsed;
  }
  return dayjs__WEBPACK_IMPORTED_MODULE_41___default()(d);
};
var drawerWidth = 240;
var MainContent = (0,_mui_material_styles__WEBPACK_IMPORTED_MODULE_38__/* ["default"] */ .Ay)('main', {
  shouldForwardProp: prop => prop !== 'open'
})(_ref => {
  var theme = _ref.theme,
    open = _ref.open;
  return _objectSpread({
    flexGrow: 1,
    padding: 0,
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen
    }),
    marginLeft: "-".concat(drawerWidth, "px")
  }, open && {
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen
    }),
    marginLeft: 0
  });
});
function BlockSalesView() {
  var navigate = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_4__/* .useNavigate */ .Zp)();
  var user = (0,react_redux__WEBPACK_IMPORTED_MODULE_2__/* .useSelector */ .d4)(_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_3__/* .selectCurrentUser */ .xu);
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_2__/* .useDispatch */ .wA)();
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState2 = _slicedToArray(_useState, 2),
    sideBar = _useState2[0],
    setSideBar = _useState2[1];
  var handleLogout = () => {
    localStorage.removeItem('user');
    dispatch((0,_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_3__/* .logOut */ .je)());
    navigate('/');
  };
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState4 = _slicedToArray(_useState3, 2),
    configs = _useState4[0],
    setConfigs = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState6 = _slicedToArray(_useState5, 2),
    factoryProducts = _useState6[0],
    setFactoryProducts = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState8 = _slicedToArray(_useState7, 2),
    bankAccounts = _useState8[0],
    setBankAccounts = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState0 = _slicedToArray(_useState9, 2),
    canCreate = _useState0[0],
    setCanCreate = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState10 = _slicedToArray(_useState1, 2),
    canDelete = _useState10[0],
    setCanDelete = _useState10[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var fetchData = /*#__PURE__*/function () {
      var _ref2 = _asyncToGenerator(function* () {
        try {
          var _accRes$data, _configRes$data, _salesRes$data, _prodRes$data, _bankRes$data;
          // Fetch Access
          var accRes = yield (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_6__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/grantAccess"));
          var userAccess = (_accRes$data = accRes.data) === null || _accRes$data === void 0 || (_accRes$data = _accRes$data.data) === null || _accRes$data === void 0 ? void 0 : _accRes$data.find(row => row.userID === user.data.id);
          var isGG = user.data.userName === 'GG';
          if (userAccess) {
            var _userAccess$modules$f;
            var blockAccess = (_userAccess$modules$f = userAccess.modules.find(m => m.moduleName === 'Block-Factory' || m.moduleName === 'Factory')) === null || _userAccess$modules$f === void 0 ? void 0 : _userAccess$modules$f.access;
            if (!isGG && !(blockAccess !== null && blockAccess !== void 0 && blockAccess.readM)) {
              react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.error("You don't have permission to access Factory Sales.");
              navigate('/AdminHome');
              return;
            }
            setCanCreate(isGG || Boolean(blockAccess === null || blockAccess === void 0 ? void 0 : blockAccess.createM));
            setCanDelete(isGG || Boolean(blockAccess === null || blockAccess === void 0 ? void 0 : blockAccess.deleteM));
          } else if (!isGG) {
            navigate('/AdminHome');
            return;
          }
          var _yield$Promise$all = yield Promise.all([axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/block-config")), axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/block-sales")), axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/factory-products")), axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/bank-accounts?activeOnly=true")).catch(() => ({
              data: {
                data: []
              }
            }))]),
            _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 4),
            configRes = _yield$Promise$all2[0],
            salesRes = _yield$Promise$all2[1],
            prodRes = _yield$Promise$all2[2],
            bankRes = _yield$Promise$all2[3];
          if (Array.isArray((_configRes$data = configRes.data) === null || _configRes$data === void 0 ? void 0 : _configRes$data.data)) {
            var configArr = configRes.data.data;
            var config = configArr.find(c => c.blockType === "GLOBAL") || configArr[0];
            setConfigs(config);
          }
          if (Array.isArray((_salesRes$data = salesRes.data) === null || _salesRes$data === void 0 ? void 0 : _salesRes$data.data)) setRecentSales(salesRes.data.data);
          if (Array.isArray((_prodRes$data = prodRes.data) === null || _prodRes$data === void 0 ? void 0 : _prodRes$data.data)) setFactoryProducts(prodRes.data.data);
          if (Array.isArray((_bankRes$data = bankRes.data) === null || _bankRes$data === void 0 ? void 0 : _bankRes$data.data)) setBankAccounts(bankRes.data.data);
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      });
      return function fetchData() {
        return _ref2.apply(this, arguments);
      };
    }();
    if (user.data.id) fetchData();
  }, [user, navigate]);
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      date: dayjs__WEBPACK_IMPORTED_MODULE_41___default()().format('YYYY-MM-DD'),
      clientName: "",
      blockType: "",
      productId: "",
      quantitySold: 0,
      pricePerUnit: 0,
      totalAmount: 0,
      paymentStatus: "Paid",
      paymentMethod: "Cash",
      accountName: "Physical Cash"
    }),
    _useState12 = _slicedToArray(_useState11, 2),
    salesData = _useState12[0],
    setSalesData = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState14 = _slicedToArray(_useState13, 2),
    recentSales = _useState14[0],
    setRecentSales = _useState14[1];
  // Unified Date range for sales logs - Start empty as requested
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState16 = _slicedToArray(_useState15, 2),
    fromDate = _useState16[0],
    setFromDate = _useState16[1];
  var _useState17 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState18 = _slicedToArray(_useState17, 2),
    toDate = _useState18[0],
    setToDate = _useState18[1];
  var _useState19 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState20 = _slicedToArray(_useState19, 2),
    editId = _useState20[0],
    setEditId = _useState20[1];
  var _useState21 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState22 = _slicedToArray(_useState21, 2),
    isSubmitting = _useState22[0],
    setIsSubmitting = _useState22[1];
  var _useState23 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(""),
    _useState24 = _slicedToArray(_useState23, 2),
    searchTerm = _useState24[0],
    setSearchTerm = _useState24[1];
  var filteredSales = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    var baseList = recentSales;

    // Apply Date Filter (Robust native Date comparison to prevent crashes)
    if (fromDate && toDate) {
      var fromD = parseDate(fromDate);
      var toD = parseDate(toDate);
      if (fromD.isValid() && toD.isValid()) {
        var fromTime = fromD.startOf('day').toDate().getTime();
        var toTime = toD.endOf('day').toDate().getTime();
        if (fromTime <= toTime) {
          baseList = baseList.filter(row => {
            var rowDate = parseDate(row.date);
            if (!rowDate.isValid()) return false;
            var rowTime = rowDate.toDate().getTime();
            return rowTime >= fromTime && rowTime <= toTime;
          });
        } else {
          baseList = []; // Inverted range
        }
      } else {
        baseList = [];
      }
    } else {
      // If user wants it EMPTY by default when no range is selected:
      baseList = [];
    }
    if (!searchTerm) return baseList;
    var s = searchTerm.toLowerCase();
    return baseList.filter(row => (row.clientName || "").toLowerCase().includes(s) || (row.blockType || "").toLowerCase().includes(s));
  }, [recentSales, searchTerm, fromDate, toDate]);
  var toggleDrawer = () => setSideBar(!sideBar);
  var handleInputChange = (field, value) => {
    var updatedData = _objectSpread(_objectSpread({}, salesData), {}, {
      [field]: value
    });
    if (field === 'blockType') {
      var matched = factoryProducts.find(p => p.name === value);
      if (matched) {
        updatedData.productId = matched._id || '';
        if (Number(matched.sellingPriceUSD) > 0 && (!editId || Number(updatedData.pricePerUnit) === 0)) {
          updatedData.pricePerUnit = Number(matched.sellingPriceUSD);
        }
      } else {
        updatedData.productId = '';
      }
    }
    if (field === 'paymentMethod') {
      if (value === 'Cash') updatedData.accountName = 'Physical Cash';else if (updatedData.accountName === 'Physical Cash') updatedData.accountName = '';
    }
    if (field === 'paymentStatus' && value === 'Unpaid') {
      updatedData.accountName = '';
    }
    if (field === 'quantitySold' || field === 'pricePerUnit' || field === 'blockType') {
      var qty = Number(updatedData.quantitySold) || 0;
      var ppu = Number(updatedData.pricePerUnit) || 0;
      updatedData.totalAmount = Number((qty * ppu).toFixed(2));
    }
    setSalesData(updatedData);
  };
  var handleSave = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(function* () {
      if (isSubmitting) return;
      if (!canCreate) {
        react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.error("You don't have permission to create or edit Factory Sales.");
        return;
      }
      if (!String(salesData.clientName || '').trim()) {
        react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.warning("Client name is required.");
        return;
      }
      if (!String(salesData.blockType || '').trim()) {
        react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.warning("Please select a product.");
        return;
      }
      var qty = Number(salesData.quantitySold);
      var ppu = Number(salesData.pricePerUnit);
      if (!Number.isFinite(qty) || qty <= 0) {
        react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.warning("Quantity sold must be greater than 0.");
        return;
      }
      if (!Number.isFinite(ppu) || ppu < 0) {
        react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.warning("Price per unit must be a valid non-negative number.");
        return;
      }
      if (salesData.paymentStatus === 'Paid' && salesData.paymentMethod !== 'Cash' && !String(salesData.accountName || '').trim()) {
        react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.warning("Please select a Bank / Mobile Money account for this paid sale.");
        return;
      }
      setIsSubmitting(true);
      try {
        var totalAmount = Number((qty * ppu).toFixed(2));
        var record = _objectSpread(_objectSpread({}, salesData), {}, {
          clientName: String(salesData.clientName).trim(),
          quantity: qty,
          quantitySold: qty,
          pricePerUnit: ppu,
          totalAmount,
          paymentStatus: salesData.paymentStatus || 'Paid',
          paymentMethod: salesData.paymentStatus === 'Paid' ? salesData.paymentMethod || 'Cash' : '',
          accountName: salesData.paymentStatus === 'Paid' ? salesData.accountName || (salesData.paymentMethod === 'Cash' ? 'Physical Cash' : '') : '',
          synced: true,
          updateS: true
        });
        var payload = _objectSpread({}, record);
        delete payload._id;
        delete payload.id;
        if (editId) {
          var targetId = salesData._id || editId;
          yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.put("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/update-block-sales/").concat(targetId), payload);
          react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.success("Sales record updated!");
        } else {
          yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/create-block-sales"), payload);
          react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.success("Sales record saved!");
        }

        // Silent Refresh
        var salesRes = yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/block-sales"));
        if (salesRes.data.data) setRecentSales(salesRes.data.data);
        setSalesData(_objectSpread(_objectSpread({}, salesData), {}, {
          clientName: "",
          blockType: "",
          productId: "",
          quantitySold: 0,
          pricePerUnit: 0,
          totalAmount: 0,
          paymentStatus: "Paid",
          paymentMethod: "Cash",
          accountName: "Physical Cash"
        }));
        setEditId(null);
      } catch (error) {
        var _error$response;
        react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.error((error === null || error === void 0 || (_error$response = error.response) === null || _error$response === void 0 || (_error$response = _error$response.data) === null || _error$response === void 0 ? void 0 : _error$response.message) || "Error saving record");
      } finally {
        setIsSubmitting(false);
      }
    });
    return function handleSave() {
      return _ref3.apply(this, arguments);
    };
  }();
  var handleEdit = record => {
    var _ref4, _record$quantitySold;
    setSalesData(_objectSpread(_objectSpread({}, record), {}, {
      quantitySold: (_ref4 = (_record$quantitySold = record.quantitySold) !== null && _record$quantitySold !== void 0 ? _record$quantitySold : record.quantity) !== null && _ref4 !== void 0 ? _ref4 : 0,
      paymentStatus: record.paymentStatus || 'Paid',
      paymentMethod: record.paymentMethod || 'Cash',
      accountName: record.accountName || (record.paymentMethod === 'Cash' || !record.paymentMethod ? 'Physical Cash' : '')
    }));
    setEditId(record._id || record.id);
    react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.info("Editing sales record.");
  };
  var handleDelete = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(function* (r) {
      if (!canDelete) {
        react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.error("You don't have permission to delete Factory Sales.");
        return;
      }
      if (yield (0,_utils_nonBlockingDialog__WEBPACK_IMPORTED_MODULE_43__/* .confirmAction */ .fN)("Are you sure you want to delete this sales record?")) {
        var serverId = r._id || r.id;
        try {
          yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/delete-block-sales"), {
            id: serverId
          });
          var salesRes = yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_39__/* .ENDPOINT_URL */ .m, "/block-sales"));
          if (salesRes.data.data) setRecentSales(salesRes.data.data);
          react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.success("Sales record deleted!");
        } catch (error) {
          var _error$response2;
          react_toastify__WEBPACK_IMPORTED_MODULE_40__/* .toast */ .oR.error((error === null || error === void 0 || (_error$response2 = error.response) === null || _error$response2 === void 0 || (_error$response2 = _error$response2.data) === null || _error$response2 === void 0 ? void 0 : _error$response2.message) || "Error deleting record.");
        }
      }
    });
    return function handleDelete(_x) {
      return _ref5.apply(this, arguments);
    };
  }();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      width: '100%',
      minHeight: '100vh',
      overflowX: 'hidden'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .Ay, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    position: "fixed",
    sx: {
      zIndex: theme => theme.zIndex.drawer + 1,
      backgroundColor: '#30368a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    color: "inherit",
    onClick: toggleDrawer,
    edge: "start",
    sx: {
      mr: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    variant: "h6",
    noWrap: true,
    component: "div",
    sx: {
      flexGrow: 1
    }
  }, "FACTORY \u2014 Sales Tracking"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_31__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_MessageAdminView__WEBPACK_IMPORTED_MODULE_32__/* ["default"] */ .A, {
    name: user.data.userName,
    role: user.data.role
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    sx: {
      marginLeft: '10px',
      marginRight: '10px'
    }
  }, user.data.userName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    color: "inherit",
    onClick: handleLogout
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_33__/* ["default"] */ .A, {
    style: {
      color: 'white'
    }
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    variant: "persistent",
    anchor: "left",
    open: sideBar,
    sx: {
      width: drawerWidth,
      flexShrink: 0,
      '& .MuiDrawer-paper': {
        width: drawerWidth,
        boxSizing: 'border-box'
      }
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      overflow: 'auto'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A, {
    onView5: 5
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(MainContent, {
    open: sideBar
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      mt: 2,
      width: '100%',
      px: 0,
      m: 0
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    container: true,
    spacing: 1
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    sx: {
      p: 3,
      borderRadius: 2,
      boxShadow: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      mb: 2
    }
  }, "New Sales Record"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_LocalizationProvider__WEBPACK_IMPORTED_MODULE_27__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_28__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_29__/* .DatePicker */ .l, {
    label: "Date",
    value: dayjs__WEBPACK_IMPORTED_MODULE_41___default()(salesData.date),
    onChange: newValue => setSalesData(_objectSpread(_objectSpread({}, salesData), {}, {
      date: newValue ? newValue.format('YYYY-MM-DD') : ""
    })),
    format: "DD/MM/YYYY",
    slotProps: {
      textField: {
        fullWidth: true
      }
    }
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Client Name",
    value: salesData.clientName,
    onChange: e => handleInputChange('clientName', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    fullWidth: true,
    select: true,
    label: "Product",
    value: salesData.blockType,
    onChange: e => handleInputChange('blockType', e.target.value)
  }, (factoryProducts.length > 0 ? factoryProducts.filter(p => p.isActive !== false || p.name === salesData.blockType).map(p => p.name) : ["Block 50", "Block 33", "Block 20", "Block 15", "Block 10", "Block 14", "Block 12"]).map(b => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    key: b,
    value: b
  }, b)))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    fullWidth: true,
    type: "number",
    label: "Quantity Sold",
    value: salesData.quantitySold,
    onChange: e => handleInputChange('quantitySold', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    fullWidth: true,
    type: "number",
    label: "Price Per Unit ($)",
    value: salesData.pricePerUnit,
    onChange: e => handleInputChange('pricePerUnit', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Total Amount ($)",
    value: salesData.totalAmount,
    InputProps: {
      readOnly: true
    },
    sx: {
      backgroundColor: '#f9f9f9'
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    fullWidth: true,
    select: true,
    label: "Payment Status",
    value: salesData.paymentStatus || 'Paid',
    onChange: e => handleInputChange('paymentStatus', e.target.value)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "Paid"
  }, "Paid"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "Unpaid"
  }, "Unpaid"))), salesData.paymentStatus !== 'Unpaid' && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    fullWidth: true,
    select: true,
    label: "Payment Method",
    value: salesData.paymentMethod || 'Cash',
    onChange: e => handleInputChange('paymentMethod', e.target.value)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "Cash"
  }, "Cash"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "Bank"
  }, "Bank Transfer"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "Mobile Money"
  }, "Mobile Money"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    fullWidth: true,
    select: true,
    label: "Account",
    value: salesData.accountName || '',
    onChange: e => handleInputChange('accountName', e.target.value)
  }, salesData.paymentMethod === 'Cash' ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "Physical Cash"
  }, "Physical Cash") : bankAccounts.map(acc => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    key: acc._id || acc.name,
    value: acc.name
  }, acc.name, " (", acc.type, ")")))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    fullWidth: true,
    variant: "contained",
    sx: {
      mt: 3,
      py: 1.5,
      backgroundColor: '#30368a'
    },
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_34__/* ["default"] */ .A, null),
    onClick: handleSave,
    disabled: isSubmitting
  }, isSubmitting ? "Saving..." : "Save Sale"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    md: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    sx: {
      p: 3,
      borderRadius: 2,
      boxShadow: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 2,
      flexWrap: 'wrap',
      gap: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    variant: "h6"
  }, "Recent Sales"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 2,
      flexWrap: 'wrap',
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    size: "small",
    label: "Search Sales",
    placeholder: "By Client or Block Type...",
    value: searchTerm,
    onChange: e => setSearchTerm(e.target.value),
    sx: {
      minWidth: 280,
      bgcolor: '#f1f3f4',
      borderRadius: 1
    },
    InputProps: {
      startAdornment: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Search__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .A, {
        sx: {
          color: 'action.active',
          mr: 1,
          fontSize: 20
        }
      })
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      alignItems: 'center',
      p: 1,
      border: '1px solid #ddd',
      borderRadius: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    variant: "caption",
    fontWeight: "bold"
  }, "Period:"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_LocalizationProvider__WEBPACK_IMPORTED_MODULE_27__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_28__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_29__/* .DatePicker */ .l, {
    label: "From",
    value: fromDate ? dayjs__WEBPACK_IMPORTED_MODULE_41___default()(fromDate) : null,
    onChange: newValue => setFromDate(newValue && newValue.isValid() ? newValue.format('YYYY-MM-DD') : null),
    format: "DD/MM/YYYY",
    slotProps: {
      textField: {
        size: 'small',
        sx: {
          width: 140
        }
      }
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_29__/* .DatePicker */ .l, {
    label: "To",
    value: toDate ? dayjs__WEBPACK_IMPORTED_MODULE_41___default()(toDate) : null,
    onChange: newValue => setToDate(newValue && newValue.isValid() ? newValue.format('YYYY-MM-DD') : null),
    format: "DD/MM/YYYY",
    slotProps: {
      textField: {
        size: 'small',
        sx: {
          width: 140
        }
      }
    }
  }))))), !fromDate || !toDate ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    severity: "warning",
    sx: {
      mt: 2,
      bgcolor: '#fffde7',
      border: '1px solid #fff59d'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("b", null, "No Filter Active:"), " Please select a date range to view sale records.") : filteredSales.length === 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    severity: "info",
    sx: {
      mt: 2
    }
  }, "No sales records found for this period.") : null, fromDate && toDate && filteredSales.length > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, {
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
    sx: {
      backgroundColor: '#f5f5f5'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      fontWeight: 'bold'
    }
  }, "Date"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      fontWeight: 'bold'
    }
  }, "Client"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      fontWeight: 'bold'
    }
  }, "Product"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    align: "right",
    sx: {
      fontWeight: 'bold'
    }
  }, "Qty"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    align: "right",
    sx: {
      fontWeight: 'bold'
    }
  }, "Amount"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      fontWeight: 'bold'
    }
  }, "Payment"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    align: "center",
    sx: {
      fontWeight: 'bold'
    }
  }, "Actions"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, null, filteredSales.map(row => {
    var _ref6, _row$quantitySold;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
      key: row._id || row.id
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, null, dayjs__WEBPACK_IMPORTED_MODULE_41___default()(row.date).format('DD/MM/YYYY')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, null, row.clientName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, null, row.blockType), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
      align: "right"
    }, (_ref6 = (_row$quantitySold = row.quantitySold) !== null && _row$quantitySold !== void 0 ? _row$quantitySold : row.quantity) !== null && _ref6 !== void 0 ? _ref6 : 0), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
      align: "right"
    }, (row.totalAmount || 0).toLocaleString(), " $"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, null, row.paymentStatus === 'Unpaid' ? 'Unpaid' : "".concat(row.paymentMethod || 'Cash').concat(row.accountName ? " (".concat(row.accountName, ")") : '')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
      align: "center"
    }, canCreate && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
      color: "primary",
      size: "small",
      onClick: () => handleEdit(row)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_37__/* ["default"] */ .A, {
      fontSize: "small"
    })), canDelete && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
      color: "error",
      size: "small",
      onClick: () => handleDelete(row)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .A, {
      fontSize: "small"
    }))));
  }))))))))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (BlockSalesView);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ }

}]);