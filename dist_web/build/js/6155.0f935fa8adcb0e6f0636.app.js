"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[6155],{

/***/ 10466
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
  d: "M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"
}), 'FileUpload');

/***/ },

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

/***/ 6325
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
  d: "M1 21h22L12 2zm12-3h-2v-2h2zm0-4h-2v-4h2z"
}), 'Warning');

/***/ },

/***/ 76155
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var _component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(13045);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(13561);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(32005);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(47767);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(86701);
/* harmony import */ var _utils_apiCache__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(46986);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_7___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_7__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(14519);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(89828);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(8532);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(88248);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(49799);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(73357);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(71543);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(77037);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(46831);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(22477);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(44090);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(57873);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(82241);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(36632);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(58763);
/* harmony import */ var _mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(62274);
/* harmony import */ var _NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(95236);
/* harmony import */ var _MessageAdminView__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(83818);
/* harmony import */ var _component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(40301);
/* harmony import */ var _mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(98984);
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(11848);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(71510);
/* harmony import */ var _utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(91396);
/* harmony import */ var react_toastify__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(99571);
/* harmony import */ var exceljs__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(24974);
/* harmony import */ var exceljs__WEBPACK_IMPORTED_MODULE_39___default = /*#__PURE__*/__webpack_require__.n(exceljs__WEBPACK_IMPORTED_MODULE_39__);
/* harmony import */ var _mui_icons_material_FileUpload__WEBPACK_IMPORTED_MODULE_40__ = __webpack_require__(10466);
/* harmony import */ var _mui_icons_material_Download__WEBPACK_IMPORTED_MODULE_41__ = __webpack_require__(10609);
/* harmony import */ var _mui_icons_material_PersonAdd__WEBPACK_IMPORTED_MODULE_42__ = __webpack_require__(40425);
/* harmony import */ var _mui_icons_material_Warning__WEBPACK_IMPORTED_MODULE_43__ = __webpack_require__(6325);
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
























var drawerWidth = 240;
var MainContent = (0,_mui_material_styles__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay)('main', {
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
function BlockConfigView() {
  var _globalConfig$laborRa, _globalConfig$laborRa2, _globalConfig$laborRa3, _globalConfig$laborRa4, _globalConfig$laborRa5, _globalConfig$laborRa6, _globalConfig$laborRa7, _globalConfig$laborRa8, _globalConfig$laborRa9, _globalConfig$laborRa0, _globalConfig$laborRa1, _globalConfig$laborRa10, _globalConfig$laborRa11, _globalConfig$laborRa12, _globalConfig$laborRa13, _globalConfig$laborRa14, _globalConfig$laborRa15, _globalConfig$laborRa16, _globalConfig$laborRa17, _globalConfig$laborRa18, _globalConfig$laborRa19, _globalConfig$laborRa20, _globalConfig$laborRa21, _globalConfig$laborRa22, _globalConfig$laborRa23, _globalConfig$laborRa24, _globalConfig$laborRa25, _globalConfig$laborRa26, _globalConfig$laborRa27, _globalConfig$laborRa28, _globalConfig$laborRa29, _globalConfig$laborRa30, _globalConfig$laborRa31, _globalConfig$laborRa32, _globalConfig$laborRa33, _globalConfig$laborRa34, _globalConfig$laborRa35, _globalConfig$laborRa36, _globalConfig$laborRa37, _globalConfig$laborRa38, _globalConfig$laborRa39, _globalConfig$laborRa40, _globalConfig$laborRa41, _globalConfig$laborRa42, _globalConfig$laborRa43, _globalConfig$laborRa44, _globalConfig$laborRa45, _globalConfig$laborRa46, _globalConfig$laborRa47, _globalConfig$laborRa48, _globalConfig$laborRa49, _globalConfig$laborRa50, _globalConfig$laborRa51, _globalConfig$laborRa52, _globalConfig$laborRa53, _globalConfig$laborRa54, _globalConfig$laborRa55, _globalConfig$laborRa56, _globalConfig$laborRa57, _globalConfig$laborRa58, _globalConfig$laborRa59, _globalConfig$laborRa60, _globalConfig$laborRa61, _globalConfig$laborRa62, _globalConfig$laborRa63, _globalConfig$laborRa64, _globalConfig$laborRa65, _globalConfig$laborRa66, _globalConfig$laborRa67, _globalConfig$laborRa68, _globalConfig$laborRa69, _globalConfig$laborRa70, _globalConfig$laborRa71, _globalConfig$laborRa72, _globalConfig$laborRa73, _globalConfig$laborRa74, _globalConfig$laborRa75, _globalConfig$laborRa76, _globalConfig$laborRa77, _globalConfig$laborRa78, _globalConfig$laborRa79, _globalConfig$laborRa80, _globalConfig$laborRa81, _globalConfig$laborRa82, _globalConfig$laborRa83, _globalConfig$laborRa84, _globalConfig$laborRa85, _globalConfig$laborRa86, _globalConfig$laborRa87, _globalConfig$laborRa88, _globalConfig$laborRa89, _globalConfig$laborRa90, _globalConfig$laborRa91, _globalConfig$laborRa92, _globalConfig$laborRa93, _globalConfig$laborRa94, _globalConfig$laborRa95;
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
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      id: 1,
      cementPrice: 0,
      concassePrice: 0,
      gravelPrice: 0,
      sandPrice: 0,
      rentPrice: 0,
      taxesPrice: 0,
      fuelPrice: 0,
      transportPrice: 0,
      commissionPrice: 0,
      supervisorSalary: 0,
      staffWages: 0,
      damageRate: 3000,
      mixerRatePerSack: 300,
      laborRates: {
        rate50_33: {
          perSack: 10000
        },
        rate20: {
          t1_sacks: 6,
          t1_rate: 9000,
          t2_sacks: 7,
          t2_rate: 16500,
          t3_sacks: 8,
          t3_rate: 19000,
          t4_sacks: 12,
          t4_rate: 21500,
          t5_rate: 24500
        },
        rate15: {
          t1_sacks: 5,
          t1_rate: 9000,
          t2_sacks: 6,
          t2_rate: 16500,
          t3_sacks: 7,
          t3_rate: 19000,
          t4_sacks: 10,
          t4_rate: 21500,
          t5_rate: 24500
        },
        rate14: {
          t1_sacks: 6,
          t1_rate: 9000,
          t2_sacks: 7,
          t2_rate: 17000,
          t3_sacks: 8,
          t3_rate: 19500,
          t4_sacks: 9,
          t4_rate: 22000,
          t5_rate: 24500
        },
        rate12: {
          t1_sacks: 6,
          t1_rate: 9000,
          t2_sacks: 7,
          t2_rate: 17000,
          t3_sacks: 8,
          t3_rate: 19500,
          t4_sacks: 9,
          t4_rate: 22000,
          t5_rate: 24500
        },
        rate10: {
          t1_sacks: 6,
          t1_rate: 9000,
          t2_sacks: 7,
          t2_rate: 17000,
          t3_sacks: 8,
          t3_rate: 19500,
          t4_sacks: 9,
          t4_rate: 22000,
          t5_rate: 24500
        }
      }
    }),
    _useState4 = _slicedToArray(_useState3, 2),
    globalConfig = _useState4[0],
    setGlobalConfig = _useState4[1];

  // Smart Check State
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState6 = _slicedToArray(_useState5, 2),
    openSmartCheck = _useState6[0],
    setOpenSmartCheck = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState8 = _slicedToArray(_useState7, 2),
    missingWorkers = _useState8[0],
    setMissingWorkers = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState0 = _slicedToArray(_useState9, 2),
    pendingData = _useState0[0],
    setPendingData = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Production'),
    _useState10 = _slicedToArray(_useState1, 2),
    pendingType = _useState10[0],
    setPendingType = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState12 = _slicedToArray(_useState11, 2),
    isLoading = _useState12[0],
    setIsLoading = _useState12[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var fetchAccess = /*#__PURE__*/function () {
      var _ref2 = _asyncToGenerator(function* () {
        try {
          var _accRes$data, _configRes$data;
          // Fetch Access
          var accRes = yield (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_6__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_36__/* .ENDPOINT_URL */ .m, "/grantAccess"));
          var userAccess = (_accRes$data = accRes.data) === null || _accRes$data === void 0 || (_accRes$data = _accRes$data.data) === null || _accRes$data === void 0 ? void 0 : _accRes$data.find(row => row.userID === user.data.id);
          var isGG = user.data.userName === 'GG';
          if (userAccess) {
            var _userAccess$modules$f;
            var blockAccess = (_userAccess$modules$f = userAccess.modules.find(m => m.moduleName === 'Block-Factory')) === null || _userAccess$modules$f === void 0 ? void 0 : _userAccess$modules$f.access;
            if (!isGG && !(blockAccess !== null && blockAccess !== void 0 && blockAccess.editM)) {
              react_toastify__WEBPACK_IMPORTED_MODULE_38__/* .toast */ .oR.error("You don't have permission to access Configuration.");
              navigate('/AdminHome');
            }
          } else if (!isGG) {
            navigate('/AdminHome');
          }

          // Fetch Config
          var configRes = yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_36__/* .ENDPOINT_URL */ .m, "/block-config"));
          if ((_configRes$data = configRes.data) !== null && _configRes$data !== void 0 && _configRes$data.data && configRes.data.data.length > 0) {
            var config = (0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_37__/* .pickActiveBlockConfig */ .tY)(configRes.data.data);
            if (!config.laborRates) {
              config.laborRates = _objectSpread({}, _utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_37__/* .DEFAULT_LABOR_RATES */ .V$);
            } else {
              config.laborRates = _objectSpread(_objectSpread({}, _utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_37__/* .DEFAULT_LABOR_RATES */ .V$), config.laborRates);
            }
            if (!config.mixerCapUnder4) config.mixerCapUnder4 = 13500;
            if (config.mixerRatePerSack === undefined) config.mixerRatePerSack = 300;
            setGlobalConfig(config);
          }
        } catch (error) {
          console.error('Error fetching initial data:', error);
        } finally {
          setIsLoading(false);
        }
      });
      return function fetchAccess() {
        return _ref2.apply(this, arguments);
      };
    }();
    if (user.data.id) fetchAccess();
  }, [user, navigate]);
  var toggleDrawer = () => setSideBar(!sideBar);
  var handleChange = (field, value) => {
    setGlobalConfig(_objectSpread(_objectSpread({}, globalConfig), {}, {
      [field]: value === '' ? '' : Number(value)
    }));
  };
  var handleLaborChange = (group, field, value) => {
    setGlobalConfig(_objectSpread(_objectSpread({}, globalConfig), {}, {
      laborRates: _objectSpread(_objectSpread({}, globalConfig.laborRates || {}), {}, {
        [group]: _objectSpread(_objectSpread({}, globalConfig.laborRates && globalConfig.laborRates[group] || {}), {}, {
          [field]: value === '' ? '' : Number(value)
        })
      })
    }));
  };
  var handleSave = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(function* () {
      try {
        var payload = _objectSpread(_objectSpread({}, globalConfig), {}, {
          blockType: "GLOBAL" // Explicitly define for backend validation
        });
        delete payload._id;
        delete payload.id;
        yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_36__/* .ENDPOINT_URL */ .m, "/create-block-config"), payload);
        react_toastify__WEBPACK_IMPORTED_MODULE_38__/* .toast */ .oR.success("Pricing configurations saved successfully!");
      } catch (error) {
        react_toastify__WEBPACK_IMPORTED_MODULE_38__/* .toast */ .oR.error("Failed to save pricing");
      }
    });
    return function handleSave() {
      return _ref3.apply(this, arguments);
    };
  }();
  var handleDownloadTemplate = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(function* (type) {
      var workbook = new (exceljs__WEBPACK_IMPORTED_MODULE_39___default().Workbook)();
      var sheet = workbook.addWorksheet(type + ' Template');
      var headers = [];
      var filename = "Block_".concat(type, "_Template.xlsx");
      if (type === 'Production') {
        headers = ['Date (DD/MM/YYYY)', 'Machine', 'Operator', 'Block Type', 'Sacks', 'Total Blocks', 'Helper 1', 'Helper 2', 'Helper 3'];
      } else if (type === 'Sales') {
        headers = ['Date (DD/MM/YYYY)', 'Client Name', 'Block Type', 'Quantity', 'Unit Price'];
      } else if (type === 'Damage') {
        headers = ['Log Date (DD/MM/YYYY)', 'Production Date (DD/MM/YYYY)', 'Machine', 'Block Type', 'Quantity Damaged'];
      }
      sheet.addRow(headers);
      sheet.getRow(1).font = {
        bold: true
      };
      var buffer = yield workbook.xlsx.writeBuffer();
      var blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      var saveAs = __webpack_require__(4213);
      saveAs(blob, filename);
      react_toastify__WEBPACK_IMPORTED_MODULE_38__/* .toast */ .oR.info("Downloaded ".concat(type, " template"));
    });
    return function handleDownloadTemplate(_x) {
      return _ref4.apply(this, arguments);
    };
  }();
  var performImport = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(function* () {
      var data = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : pendingData;
      var type = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : pendingType;
      var successCount = 0;
      var endpointMap = {
        'Production': 'create-block-production',
        'Sales': 'create-block-sales',
        'Damage': 'create-block-damage'
      };
      for (var item of data) {
        try {
          yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_36__/* .ENDPOINT_URL */ .m, "/").concat(endpointMap[type]), item);
          successCount++;
        } catch (err) {
          console.error("Failed to push imported ".concat(type, " record"), err);
        }
      }
      react_toastify__WEBPACK_IMPORTED_MODULE_38__/* .toast */ .oR.success("Imported ".concat(successCount, " ").concat(type, " records!"));
      setOpenSmartCheck(false);
      setMissingWorkers([]);
      setPendingData([]);
    });
    return function performImport() {
      return _ref5.apply(this, arguments);
    };
  }();
  var handleExcelImport = /*#__PURE__*/function () {
    var _ref6 = _asyncToGenerator(function* (e) {
      var type = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 'Production';
      var file = e.target.files[0];
      if (!file) return;
      var workbook = new (exceljs__WEBPACK_IMPORTED_MODULE_39___default().Workbook)();
      try {
        var buffer = yield file.arrayBuffer();
        yield workbook.xlsx.load(buffer);
        var worksheet = workbook.getWorksheet(1);
        var importedData = [];
        worksheet.eachRow((row, rowNumber) => {
          if (rowNumber > 1) {
            var cell1 = row.getCell(1).value;
            var dateVal = dayjs__WEBPACK_IMPORTED_MODULE_7___default()(cell1, ['DD/MM/YYYY', 'YYYY-MM-DD']).isValid() ? dayjs__WEBPACK_IMPORTED_MODULE_7___default()(cell1, ['DD/MM/YYYY', 'YYYY-MM-DD']).format('YYYY-MM-DD') : null;
            if (type === 'Production') {
              var machine = row.getCell(2).value;
              var operator = row.getCell(3).value;
              var blockType = row.getCell(4).value;
              var sacks = parseInt(row.getCell(5).value) || 0;
              var totalBlocks = parseInt(row.getCell(6).value) || 0;
              var h1 = row.getCell(7).value;
              var h2 = row.getCell(8).value;
              var h3 = row.getCell(9).value;
              if (dateVal && machine && operator && sacks > 0) {
                var avgPerSack = Math.floor(totalBlocks / sacks);
                var remainder = totalBlocks % sacks;
                var sackDetails = Array.from({
                  length: sacks
                }).map((_, i) => avgPerSack + (i < remainder ? 1 : 0));
                importedData.push({
                  date: dateVal,
                  machineNo: String(machine),
                  operatorName: String(operator),
                  helper1: h1 ? String(h1) : "",
                  helper2: h2 ? String(h2) : "",
                  helper3: h3 ? String(h3) : "",
                  blockType: String(blockType || "Block 20"),
                  sacksUsed: sacks,
                  sackDetails,
                  totalBlocks,
                  cementUsed: sacks,
                  synced: false,
                  updateS: true
                });
              }
            } else if (type === 'Sales') {
              var client = row.getCell(2).value;
              var bType = row.getCell(3).value;
              var qty = parseFloat(row.getCell(4).value) || 0;
              var price = parseFloat(row.getCell(5).value) || 0;
              if (dateVal && client && qty > 0) {
                importedData.push({
                  date: dateVal,
                  clientName: String(client),
                  blockType: String(bType || "Block 20"),
                  quantitySold: qty,
                  pricePerUnit: price,
                  totalAmount: qty * price,
                  synced: false,
                  updateS: true
                });
              }
            } else if (type === 'Damage') {
              var cell2 = row.getCell(2).value;
              var prodDate = dayjs__WEBPACK_IMPORTED_MODULE_7___default()(cell2, ['DD/MM/YYYY', 'YYYY-MM-DD']).isValid() ? dayjs__WEBPACK_IMPORTED_MODULE_7___default()(cell2, ['DD/MM/YYYY', 'YYYY-MM-DD']).format('YYYY-MM-DD') : null;
              var _machine = row.getCell(3).value;
              var _bType = row.getCell(4).value;
              var _qty = parseInt(row.getCell(5).value) || 0;
              if (dateVal && _machine && _qty > 0) {
                importedData.push({
                  date: dateVal,
                  productionDate: prodDate,
                  machineNo: String(_machine),
                  blockType: String(_bType || "Block 20"),
                  damagedBlocks: _qty,
                  damageRate: Number(globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig.damageRate) || 3000,
                  synced: false,
                  updateS: true
                });
              }
            }
          }
        });
        if (importedData.length === 0) {
          react_toastify__WEBPACK_IMPORTED_MODULE_38__/* .toast */ .oR.warning("No valid data found in Excel sheet.");
          return;
        }

        // --- SMART CHECK ---
        if (type === 'Production') {
          var uniqueWorkersInFile = new Set();
          importedData.forEach(d => {
            if (d.operatorName) uniqueWorkersInFile.add(d.operatorName);
            if (d.helper1) uniqueWorkersInFile.add(d.helper1);
            if (d.helper2) uniqueWorkersInFile.add(d.helper2);
            if (d.helper3) uniqueWorkersInFile.add(d.helper3);
          });
          var empRes = yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_36__/* .ENDPOINT_URL */ .m, "/employee"));
          var registeredEmployees = empRes.data.data;
          var registeredNames = new Set(registeredEmployees.map(e => e.employeeName.trim().toUpperCase()));
          var missing = Array.from(uniqueWorkersInFile).filter(w => !registeredNames.has(w.trim().toUpperCase()));
          if (missing.length > 0) {
            setMissingWorkers(missing);
            setPendingData(importedData);
            setPendingType(type);
            setOpenSmartCheck(true);
            return;
          }
        }

        // If no missing or not Production, proceed
        yield performImport(importedData, type);
      } catch (error) {
        console.error("Excel import failed", error);
        react_toastify__WEBPACK_IMPORTED_MODULE_38__/* .toast */ .oR.error("Import failed. Check file format.");
      }
    });
    return function handleExcelImport(_x2) {
      return _ref6.apply(this, arguments);
    };
  }();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      display: 'flex'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .Ay, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    position: "fixed",
    sx: {
      zIndex: theme => theme.zIndex.drawer + 1,
      backgroundColor: '#30368a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    color: "inherit",
    onClick: toggleDrawer,
    edge: "start",
    sx: {
      mr: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    noWrap: true,
    sx: {
      flexGrow: 1
    }
  }, "FACTORY \u2014 Pricing & Overheads"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_31__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_MessageAdminView__WEBPACK_IMPORTED_MODULE_32__/* ["default"] */ .A, {
    name: user.data.userName,
    role: user.data.role
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    sx: {
      marginLeft: '10px',
      marginRight: '10px'
    }
  }, user.data.userName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    color: "inherit",
    onClick: handleLogout
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_33__/* ["default"] */ .A, {
    style: {
      color: 'white'
    }
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .Ay, {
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
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      overflow: 'auto'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A, {
    onView5: 5
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(MainContent, {
    open: sideBar
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      mt: 2,
      width: '100%',
      px: 0,
      m: 0
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 1
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, isLoading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '50vh'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    size: 60
  })) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    sx: {
      p: 4,
      borderRadius: 2,
      boxShadow: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      mb: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h5",
    color: "primary",
    fontWeight: "bold"
  }, "Market Pricing (Unit Costs in $)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    variant: "contained",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_34__/* ["default"] */ .A, null),
    onClick: handleSave,
    sx: {
      bgcolor: '#30368a'
    }
  }, "Save Changes")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      mb: 4
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 3,
    sx: {
      mb: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Cement (per sack $)",
    type: "number",
    value: globalConfig.cementPrice,
    onChange: e => handleChange('cementPrice', e.target.value),
    variant: "outlined"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Concasse (per m\xB3 $)",
    type: "number",
    value: globalConfig.concassePrice,
    onChange: e => handleChange('concassePrice', e.target.value),
    variant: "outlined"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Gravel (per m\xB3 $)",
    type: "number",
    value: globalConfig.gravelPrice,
    onChange: e => handleChange('gravelPrice', e.target.value),
    variant: "outlined"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Sand (per m\xB3 $)",
    type: "number",
    value: globalConfig.sandPrice,
    onChange: e => handleChange('sandPrice', e.target.value),
    variant: "outlined"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Wheelbarrows per m\xB3",
    type: "number",
    value: globalConfig.wheelbarrowPerM3 || 15,
    onChange: e => handleChange('wheelbarrowPerM3', e.target.value),
    variant: "outlined"
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      mb: 2
    }
  }, "Daily/Monthly Overheads ($)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rent ($)",
    type: "number",
    value: globalConfig.rentPrice,
    onChange: e => handleChange('rentPrice', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Taxes ($)",
    type: "number",
    value: globalConfig.taxesPrice,
    onChange: e => handleChange('taxesPrice', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Fuel ($)",
    type: "number",
    value: globalConfig.fuelPrice,
    onChange: e => handleChange('fuelPrice', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Transport ($)",
    type: "number",
    value: globalConfig.transportPrice,
    onChange: e => handleChange('transportPrice', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Commission ($)",
    type: "number",
    value: globalConfig.commissionPrice,
    onChange: e => handleChange('commissionPrice', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Supervisor Salary ($/month)",
    type: "number",
    value: globalConfig.supervisorSalary || 0,
    onChange: e => handleChange('supervisorSalary', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Staff Wages ($/month)",
    type: "number",
    value: globalConfig.staffWages || 0,
    onChange: e => handleChange('staffWages', e.target.value)
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      mt: 4,
      mb: 2
    }
  }, "Penalties"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Damage Rate (FC per block)",
    type: "number",
    value: globalConfig.damageRate || 0,
    onChange: e => handleChange('damageRate', e.target.value),
    helperText: "Deducted equally from workers per broken block"
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    sx: {
      p: 4,
      mt: 3,
      borderRadius: 2,
      boxShadow: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h5",
    color: "primary",
    fontWeight: "bold",
    sx: {
      mb: 3
    }
  }, "Labor Payment Rates Configuration (FC)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      mb: 3
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      mb: 4,
      p: 2,
      bgcolor: '#f8f9fa',
      borderRadius: 1,
      border: '1px solid #dee2e6'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      color: '#30368a',
      mb: 2
    }
  }, "Mixer Team Configuration"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Mixer Rate per Sack (FC)",
    type: "number",
    variant: "outlined",
    value: globalConfig.mixerRatePerSack !== undefined ? globalConfig.mixerRatePerSack : 300,
    onChange: e => handleChange('mixerRatePerSack', e.target.value),
    helperText: "Mixer payout per sack processed on a given date"
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      mb: 2
    }
  }, "Block 50 & 33"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 3,
    sx: {
      mb: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate per Sack (FC)",
    type: "number",
    value: (_globalConfig$laborRa = (_globalConfig$laborRa2 = globalConfig.laborRates) === null || _globalConfig$laborRa2 === void 0 || (_globalConfig$laborRa2 = _globalConfig$laborRa2.rate50_33) === null || _globalConfig$laborRa2 === void 0 ? void 0 : _globalConfig$laborRa2.perSack) !== null && _globalConfig$laborRa !== void 0 ? _globalConfig$laborRa : '',
    onChange: e => handleLaborChange('rate50_33', 'perSack', e.target.value)
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      mb: 2
    }
  }, "Block 20"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2,
    sx: {
      mb: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2264 Sacks (Tier 1)",
    type: "number",
    value: (_globalConfig$laborRa3 = (_globalConfig$laborRa4 = globalConfig.laborRates) === null || _globalConfig$laborRa4 === void 0 || (_globalConfig$laborRa4 = _globalConfig$laborRa4.rate20) === null || _globalConfig$laborRa4 === void 0 ? void 0 : _globalConfig$laborRa4.t1_sacks) !== null && _globalConfig$laborRa3 !== void 0 ? _globalConfig$laborRa3 : '',
    onChange: e => handleLaborChange('rate20', 't1_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 1) (FC)",
    type: "number",
    value: (_globalConfig$laborRa5 = (_globalConfig$laborRa6 = globalConfig.laborRates) === null || _globalConfig$laborRa6 === void 0 || (_globalConfig$laborRa6 = _globalConfig$laborRa6.rate20) === null || _globalConfig$laborRa6 === void 0 ? void 0 : _globalConfig$laborRa6.t1_rate) !== null && _globalConfig$laborRa5 !== void 0 ? _globalConfig$laborRa5 : '',
    onChange: e => handleLaborChange('rate20', 't1_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2264 Sacks (Tier 2)",
    type: "number",
    value: (_globalConfig$laborRa7 = (_globalConfig$laborRa8 = globalConfig.laborRates) === null || _globalConfig$laborRa8 === void 0 || (_globalConfig$laborRa8 = _globalConfig$laborRa8.rate20) === null || _globalConfig$laborRa8 === void 0 ? void 0 : _globalConfig$laborRa8.t2_sacks) !== null && _globalConfig$laborRa7 !== void 0 ? _globalConfig$laborRa7 : '',
    onChange: e => handleLaborChange('rate20', 't2_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 2) (FC)",
    type: "number",
    value: (_globalConfig$laborRa9 = (_globalConfig$laborRa0 = globalConfig.laborRates) === null || _globalConfig$laborRa0 === void 0 || (_globalConfig$laborRa0 = _globalConfig$laborRa0.rate20) === null || _globalConfig$laborRa0 === void 0 ? void 0 : _globalConfig$laborRa0.t2_rate) !== null && _globalConfig$laborRa9 !== void 0 ? _globalConfig$laborRa9 : '',
    onChange: e => handleLaborChange('rate20', 't2_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 3)",
    type: "number",
    value: (_globalConfig$laborRa1 = (_globalConfig$laborRa10 = globalConfig.laborRates) === null || _globalConfig$laborRa10 === void 0 || (_globalConfig$laborRa10 = _globalConfig$laborRa10.rate20) === null || _globalConfig$laborRa10 === void 0 ? void 0 : _globalConfig$laborRa10.t3_sacks) !== null && _globalConfig$laborRa1 !== void 0 ? _globalConfig$laborRa1 : '',
    onChange: e => handleLaborChange('rate20', 't3_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 3) (FC)",
    type: "number",
    value: (_globalConfig$laborRa11 = (_globalConfig$laborRa12 = globalConfig.laborRates) === null || _globalConfig$laborRa12 === void 0 || (_globalConfig$laborRa12 = _globalConfig$laborRa12.rate20) === null || _globalConfig$laborRa12 === void 0 ? void 0 : _globalConfig$laborRa12.t3_rate) !== null && _globalConfig$laborRa11 !== void 0 ? _globalConfig$laborRa11 : '',
    onChange: e => handleLaborChange('rate20', 't3_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2264 Sacks (Tier 4)",
    type: "number",
    value: (_globalConfig$laborRa13 = (_globalConfig$laborRa14 = globalConfig.laborRates) === null || _globalConfig$laborRa14 === void 0 || (_globalConfig$laborRa14 = _globalConfig$laborRa14.rate20) === null || _globalConfig$laborRa14 === void 0 ? void 0 : _globalConfig$laborRa14.t4_sacks) !== null && _globalConfig$laborRa13 !== void 0 ? _globalConfig$laborRa13 : '',
    onChange: e => handleLaborChange('rate20', 't4_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 4) (FC)",
    type: "number",
    value: (_globalConfig$laborRa15 = (_globalConfig$laborRa16 = globalConfig.laborRates) === null || _globalConfig$laborRa16 === void 0 || (_globalConfig$laborRa16 = _globalConfig$laborRa16.rate20) === null || _globalConfig$laborRa16 === void 0 ? void 0 : _globalConfig$laborRa16.t4_rate) !== null && _globalConfig$laborRa15 !== void 0 ? _globalConfig$laborRa15 : '',
    onChange: e => handleLaborChange('rate20', 't4_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "> ".concat(((_globalConfig$laborRa17 = globalConfig.laborRates) === null || _globalConfig$laborRa17 === void 0 || (_globalConfig$laborRa17 = _globalConfig$laborRa17.rate20) === null || _globalConfig$laborRa17 === void 0 ? void 0 : _globalConfig$laborRa17.t4_sacks) || 12, " Sacks Rate"),
    type: "number",
    value: (_globalConfig$laborRa18 = (_globalConfig$laborRa19 = globalConfig.laborRates) === null || _globalConfig$laborRa19 === void 0 || (_globalConfig$laborRa19 = _globalConfig$laborRa19.rate20) === null || _globalConfig$laborRa19 === void 0 ? void 0 : _globalConfig$laborRa19.t5_rate) !== null && _globalConfig$laborRa18 !== void 0 ? _globalConfig$laborRa18 : '',
    onChange: e => handleLaborChange('rate20', 't5_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      mb: 2
    }
  }, "Block 15"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2,
    sx: {
      mb: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2264 Sacks (Tier 1)",
    type: "number",
    value: (_globalConfig$laborRa20 = (_globalConfig$laborRa21 = globalConfig.laborRates) === null || _globalConfig$laborRa21 === void 0 || (_globalConfig$laborRa21 = _globalConfig$laborRa21.rate15) === null || _globalConfig$laborRa21 === void 0 ? void 0 : _globalConfig$laborRa21.t1_sacks) !== null && _globalConfig$laborRa20 !== void 0 ? _globalConfig$laborRa20 : '',
    onChange: e => handleLaborChange('rate15', 't1_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 1) (FC)",
    type: "number",
    value: (_globalConfig$laborRa22 = (_globalConfig$laborRa23 = globalConfig.laborRates) === null || _globalConfig$laborRa23 === void 0 || (_globalConfig$laborRa23 = _globalConfig$laborRa23.rate15) === null || _globalConfig$laborRa23 === void 0 ? void 0 : _globalConfig$laborRa23.t1_rate) !== null && _globalConfig$laborRa22 !== void 0 ? _globalConfig$laborRa22 : '',
    onChange: e => handleLaborChange('rate15', 't1_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 2)",
    type: "number",
    value: (_globalConfig$laborRa24 = (_globalConfig$laborRa25 = globalConfig.laborRates) === null || _globalConfig$laborRa25 === void 0 || (_globalConfig$laborRa25 = _globalConfig$laborRa25.rate15) === null || _globalConfig$laborRa25 === void 0 ? void 0 : _globalConfig$laborRa25.t2_sacks) !== null && _globalConfig$laborRa24 !== void 0 ? _globalConfig$laborRa24 : '',
    onChange: e => handleLaborChange('rate15', 't2_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 2) (FC)",
    type: "number",
    value: (_globalConfig$laborRa26 = (_globalConfig$laborRa27 = globalConfig.laborRates) === null || _globalConfig$laborRa27 === void 0 || (_globalConfig$laborRa27 = _globalConfig$laborRa27.rate15) === null || _globalConfig$laborRa27 === void 0 ? void 0 : _globalConfig$laborRa27.t2_rate) !== null && _globalConfig$laborRa26 !== void 0 ? _globalConfig$laborRa26 : '',
    onChange: e => handleLaborChange('rate15', 't2_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 3)",
    type: "number",
    value: (_globalConfig$laborRa28 = (_globalConfig$laborRa29 = globalConfig.laborRates) === null || _globalConfig$laborRa29 === void 0 || (_globalConfig$laborRa29 = _globalConfig$laborRa29.rate15) === null || _globalConfig$laborRa29 === void 0 ? void 0 : _globalConfig$laborRa29.t3_sacks) !== null && _globalConfig$laborRa28 !== void 0 ? _globalConfig$laborRa28 : '',
    onChange: e => handleLaborChange('rate15', 't3_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 3) (FC)",
    type: "number",
    value: (_globalConfig$laborRa30 = (_globalConfig$laborRa31 = globalConfig.laborRates) === null || _globalConfig$laborRa31 === void 0 || (_globalConfig$laborRa31 = _globalConfig$laborRa31.rate15) === null || _globalConfig$laborRa31 === void 0 ? void 0 : _globalConfig$laborRa31.t3_rate) !== null && _globalConfig$laborRa30 !== void 0 ? _globalConfig$laborRa30 : '',
    onChange: e => handleLaborChange('rate15', 't3_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2264 Sacks (Tier 4)",
    type: "number",
    value: (_globalConfig$laborRa32 = (_globalConfig$laborRa33 = globalConfig.laborRates) === null || _globalConfig$laborRa33 === void 0 || (_globalConfig$laborRa33 = _globalConfig$laborRa33.rate15) === null || _globalConfig$laborRa33 === void 0 ? void 0 : _globalConfig$laborRa33.t4_sacks) !== null && _globalConfig$laborRa32 !== void 0 ? _globalConfig$laborRa32 : '',
    onChange: e => handleLaborChange('rate15', 't4_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 4) (FC)",
    type: "number",
    value: (_globalConfig$laborRa34 = (_globalConfig$laborRa35 = globalConfig.laborRates) === null || _globalConfig$laborRa35 === void 0 || (_globalConfig$laborRa35 = _globalConfig$laborRa35.rate15) === null || _globalConfig$laborRa35 === void 0 ? void 0 : _globalConfig$laborRa35.t4_rate) !== null && _globalConfig$laborRa34 !== void 0 ? _globalConfig$laborRa34 : '',
    onChange: e => handleLaborChange('rate15', 't4_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "> ".concat(((_globalConfig$laborRa36 = globalConfig.laborRates) === null || _globalConfig$laborRa36 === void 0 || (_globalConfig$laborRa36 = _globalConfig$laborRa36.rate15) === null || _globalConfig$laborRa36 === void 0 ? void 0 : _globalConfig$laborRa36.t4_sacks) || 10, " Sacks Rate"),
    type: "number",
    value: (_globalConfig$laborRa37 = (_globalConfig$laborRa38 = globalConfig.laborRates) === null || _globalConfig$laborRa38 === void 0 || (_globalConfig$laborRa38 = _globalConfig$laborRa38.rate15) === null || _globalConfig$laborRa38 === void 0 ? void 0 : _globalConfig$laborRa38.t5_rate) !== null && _globalConfig$laborRa37 !== void 0 ? _globalConfig$laborRa37 : '',
    onChange: e => handleLaborChange('rate15', 't5_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      mb: 2
    }
  }, "Block 14"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2,
    sx: {
      mb: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2264 Sacks (Tier 1)",
    type: "number",
    value: (_globalConfig$laborRa39 = (_globalConfig$laborRa40 = globalConfig.laborRates) === null || _globalConfig$laborRa40 === void 0 || (_globalConfig$laborRa40 = _globalConfig$laborRa40.rate14) === null || _globalConfig$laborRa40 === void 0 ? void 0 : _globalConfig$laborRa40.t1_sacks) !== null && _globalConfig$laborRa39 !== void 0 ? _globalConfig$laborRa39 : '',
    onChange: e => handleLaborChange('rate14', 't1_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 1) (FC)",
    type: "number",
    value: (_globalConfig$laborRa41 = (_globalConfig$laborRa42 = globalConfig.laborRates) === null || _globalConfig$laborRa42 === void 0 || (_globalConfig$laborRa42 = _globalConfig$laborRa42.rate14) === null || _globalConfig$laborRa42 === void 0 ? void 0 : _globalConfig$laborRa42.t1_rate) !== null && _globalConfig$laborRa41 !== void 0 ? _globalConfig$laborRa41 : '',
    onChange: e => handleLaborChange('rate14', 't1_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 2)",
    type: "number",
    value: (_globalConfig$laborRa43 = (_globalConfig$laborRa44 = globalConfig.laborRates) === null || _globalConfig$laborRa44 === void 0 || (_globalConfig$laborRa44 = _globalConfig$laborRa44.rate14) === null || _globalConfig$laborRa44 === void 0 ? void 0 : _globalConfig$laborRa44.t2_sacks) !== null && _globalConfig$laborRa43 !== void 0 ? _globalConfig$laborRa43 : '',
    onChange: e => handleLaborChange('rate14', 't2_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 2) (FC)",
    type: "number",
    value: (_globalConfig$laborRa45 = (_globalConfig$laborRa46 = globalConfig.laborRates) === null || _globalConfig$laborRa46 === void 0 || (_globalConfig$laborRa46 = _globalConfig$laborRa46.rate14) === null || _globalConfig$laborRa46 === void 0 ? void 0 : _globalConfig$laborRa46.t2_rate) !== null && _globalConfig$laborRa45 !== void 0 ? _globalConfig$laborRa45 : '',
    onChange: e => handleLaborChange('rate14', 't2_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 3)",
    type: "number",
    value: (_globalConfig$laborRa47 = (_globalConfig$laborRa48 = globalConfig.laborRates) === null || _globalConfig$laborRa48 === void 0 || (_globalConfig$laborRa48 = _globalConfig$laborRa48.rate14) === null || _globalConfig$laborRa48 === void 0 ? void 0 : _globalConfig$laborRa48.t3_sacks) !== null && _globalConfig$laborRa47 !== void 0 ? _globalConfig$laborRa47 : '',
    onChange: e => handleLaborChange('rate14', 't3_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 3) (FC)",
    type: "number",
    value: (_globalConfig$laborRa49 = (_globalConfig$laborRa50 = globalConfig.laborRates) === null || _globalConfig$laborRa50 === void 0 || (_globalConfig$laborRa50 = _globalConfig$laborRa50.rate14) === null || _globalConfig$laborRa50 === void 0 ? void 0 : _globalConfig$laborRa50.t3_rate) !== null && _globalConfig$laborRa49 !== void 0 ? _globalConfig$laborRa49 : '',
    onChange: e => handleLaborChange('rate14', 't3_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 4)",
    type: "number",
    value: (_globalConfig$laborRa51 = (_globalConfig$laborRa52 = globalConfig.laborRates) === null || _globalConfig$laborRa52 === void 0 || (_globalConfig$laborRa52 = _globalConfig$laborRa52.rate14) === null || _globalConfig$laborRa52 === void 0 ? void 0 : _globalConfig$laborRa52.t4_sacks) !== null && _globalConfig$laborRa51 !== void 0 ? _globalConfig$laborRa51 : '',
    onChange: e => handleLaborChange('rate14', 't4_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 4) (FC)",
    type: "number",
    value: (_globalConfig$laborRa53 = (_globalConfig$laborRa54 = globalConfig.laborRates) === null || _globalConfig$laborRa54 === void 0 || (_globalConfig$laborRa54 = _globalConfig$laborRa54.rate14) === null || _globalConfig$laborRa54 === void 0 ? void 0 : _globalConfig$laborRa54.t4_rate) !== null && _globalConfig$laborRa53 !== void 0 ? _globalConfig$laborRa53 : '',
    onChange: e => handleLaborChange('rate14', 't4_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2265 ".concat((_globalConfig$laborRa55 = globalConfig.laborRates) !== null && _globalConfig$laborRa55 !== void 0 && (_globalConfig$laborRa55 = _globalConfig$laborRa55.rate14) !== null && _globalConfig$laborRa55 !== void 0 && _globalConfig$laborRa55.t4_sacks ? Number(globalConfig.laborRates.rate14.t4_sacks) + 1 : 10, " Sacks Rate"),
    type: "number",
    value: (_globalConfig$laborRa56 = (_globalConfig$laborRa57 = globalConfig.laborRates) === null || _globalConfig$laborRa57 === void 0 || (_globalConfig$laborRa57 = _globalConfig$laborRa57.rate14) === null || _globalConfig$laborRa57 === void 0 ? void 0 : _globalConfig$laborRa57.t5_rate) !== null && _globalConfig$laborRa56 !== void 0 ? _globalConfig$laborRa56 : '',
    onChange: e => handleLaborChange('rate14', 't5_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      mb: 2
    }
  }, "Block 12"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2,
    sx: {
      mb: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2264 Sacks (Tier 1)",
    type: "number",
    value: (_globalConfig$laborRa58 = (_globalConfig$laborRa59 = globalConfig.laborRates) === null || _globalConfig$laborRa59 === void 0 || (_globalConfig$laborRa59 = _globalConfig$laborRa59.rate12) === null || _globalConfig$laborRa59 === void 0 ? void 0 : _globalConfig$laborRa59.t1_sacks) !== null && _globalConfig$laborRa58 !== void 0 ? _globalConfig$laborRa58 : '',
    onChange: e => handleLaborChange('rate12', 't1_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 1) (FC)",
    type: "number",
    value: (_globalConfig$laborRa60 = (_globalConfig$laborRa61 = globalConfig.laborRates) === null || _globalConfig$laborRa61 === void 0 || (_globalConfig$laborRa61 = _globalConfig$laborRa61.rate12) === null || _globalConfig$laborRa61 === void 0 ? void 0 : _globalConfig$laborRa61.t1_rate) !== null && _globalConfig$laborRa60 !== void 0 ? _globalConfig$laborRa60 : '',
    onChange: e => handleLaborChange('rate12', 't1_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 2)",
    type: "number",
    value: (_globalConfig$laborRa62 = (_globalConfig$laborRa63 = globalConfig.laborRates) === null || _globalConfig$laborRa63 === void 0 || (_globalConfig$laborRa63 = _globalConfig$laborRa63.rate12) === null || _globalConfig$laborRa63 === void 0 ? void 0 : _globalConfig$laborRa63.t2_sacks) !== null && _globalConfig$laborRa62 !== void 0 ? _globalConfig$laborRa62 : '',
    onChange: e => handleLaborChange('rate12', 't2_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 2) (FC)",
    type: "number",
    value: (_globalConfig$laborRa64 = (_globalConfig$laborRa65 = globalConfig.laborRates) === null || _globalConfig$laborRa65 === void 0 || (_globalConfig$laborRa65 = _globalConfig$laborRa65.rate12) === null || _globalConfig$laborRa65 === void 0 ? void 0 : _globalConfig$laborRa65.t2_rate) !== null && _globalConfig$laborRa64 !== void 0 ? _globalConfig$laborRa64 : '',
    onChange: e => handleLaborChange('rate12', 't2_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 3)",
    type: "number",
    value: (_globalConfig$laborRa66 = (_globalConfig$laborRa67 = globalConfig.laborRates) === null || _globalConfig$laborRa67 === void 0 || (_globalConfig$laborRa67 = _globalConfig$laborRa67.rate12) === null || _globalConfig$laborRa67 === void 0 ? void 0 : _globalConfig$laborRa67.t3_sacks) !== null && _globalConfig$laborRa66 !== void 0 ? _globalConfig$laborRa66 : '',
    onChange: e => handleLaborChange('rate12', 't3_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 3) (FC)",
    type: "number",
    value: (_globalConfig$laborRa68 = (_globalConfig$laborRa69 = globalConfig.laborRates) === null || _globalConfig$laborRa69 === void 0 || (_globalConfig$laborRa69 = _globalConfig$laborRa69.rate12) === null || _globalConfig$laborRa69 === void 0 ? void 0 : _globalConfig$laborRa69.t3_rate) !== null && _globalConfig$laborRa68 !== void 0 ? _globalConfig$laborRa68 : '',
    onChange: e => handleLaborChange('rate12', 't3_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 4)",
    type: "number",
    value: (_globalConfig$laborRa70 = (_globalConfig$laborRa71 = globalConfig.laborRates) === null || _globalConfig$laborRa71 === void 0 || (_globalConfig$laborRa71 = _globalConfig$laborRa71.rate12) === null || _globalConfig$laborRa71 === void 0 ? void 0 : _globalConfig$laborRa71.t4_sacks) !== null && _globalConfig$laborRa70 !== void 0 ? _globalConfig$laborRa70 : '',
    onChange: e => handleLaborChange('rate12', 't4_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 4) (FC)",
    type: "number",
    value: (_globalConfig$laborRa72 = (_globalConfig$laborRa73 = globalConfig.laborRates) === null || _globalConfig$laborRa73 === void 0 || (_globalConfig$laborRa73 = _globalConfig$laborRa73.rate12) === null || _globalConfig$laborRa73 === void 0 ? void 0 : _globalConfig$laborRa73.t4_rate) !== null && _globalConfig$laborRa72 !== void 0 ? _globalConfig$laborRa72 : '',
    onChange: e => handleLaborChange('rate12', 't4_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2265 ".concat((_globalConfig$laborRa74 = globalConfig.laborRates) !== null && _globalConfig$laborRa74 !== void 0 && (_globalConfig$laborRa74 = _globalConfig$laborRa74.rate12) !== null && _globalConfig$laborRa74 !== void 0 && _globalConfig$laborRa74.t4_sacks ? Number(globalConfig.laborRates.rate12.t4_sacks) + 1 : 10, " Sacks Rate"),
    type: "number",
    value: (_globalConfig$laborRa75 = (_globalConfig$laborRa76 = globalConfig.laborRates) === null || _globalConfig$laborRa76 === void 0 || (_globalConfig$laborRa76 = _globalConfig$laborRa76.rate12) === null || _globalConfig$laborRa76 === void 0 ? void 0 : _globalConfig$laborRa76.t5_rate) !== null && _globalConfig$laborRa75 !== void 0 ? _globalConfig$laborRa75 : '',
    onChange: e => handleLaborChange('rate12', 't5_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      mb: 2
    }
  }, "Block 10"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2264 Sacks (Tier 1)",
    type: "number",
    value: (_globalConfig$laborRa77 = (_globalConfig$laborRa78 = globalConfig.laborRates) === null || _globalConfig$laborRa78 === void 0 || (_globalConfig$laborRa78 = _globalConfig$laborRa78.rate10) === null || _globalConfig$laborRa78 === void 0 ? void 0 : _globalConfig$laborRa78.t1_sacks) !== null && _globalConfig$laborRa77 !== void 0 ? _globalConfig$laborRa77 : '',
    onChange: e => handleLaborChange('rate10', 't1_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 1) (FC)",
    type: "number",
    value: (_globalConfig$laborRa79 = (_globalConfig$laborRa80 = globalConfig.laborRates) === null || _globalConfig$laborRa80 === void 0 || (_globalConfig$laborRa80 = _globalConfig$laborRa80.rate10) === null || _globalConfig$laborRa80 === void 0 ? void 0 : _globalConfig$laborRa80.t1_rate) !== null && _globalConfig$laborRa79 !== void 0 ? _globalConfig$laborRa79 : '',
    onChange: e => handleLaborChange('rate10', 't1_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 2)",
    type: "number",
    value: (_globalConfig$laborRa81 = (_globalConfig$laborRa82 = globalConfig.laborRates) === null || _globalConfig$laborRa82 === void 0 || (_globalConfig$laborRa82 = _globalConfig$laborRa82.rate10) === null || _globalConfig$laborRa82 === void 0 ? void 0 : _globalConfig$laborRa82.t2_sacks) !== null && _globalConfig$laborRa81 !== void 0 ? _globalConfig$laborRa81 : '',
    onChange: e => handleLaborChange('rate10', 't2_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 2) (FC)",
    type: "number",
    value: (_globalConfig$laborRa83 = (_globalConfig$laborRa84 = globalConfig.laborRates) === null || _globalConfig$laborRa84 === void 0 || (_globalConfig$laborRa84 = _globalConfig$laborRa84.rate10) === null || _globalConfig$laborRa84 === void 0 ? void 0 : _globalConfig$laborRa84.t2_rate) !== null && _globalConfig$laborRa83 !== void 0 ? _globalConfig$laborRa83 : '',
    onChange: e => handleLaborChange('rate10', 't2_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 3)",
    type: "number",
    value: (_globalConfig$laborRa85 = (_globalConfig$laborRa86 = globalConfig.laborRates) === null || _globalConfig$laborRa86 === void 0 || (_globalConfig$laborRa86 = _globalConfig$laborRa86.rate10) === null || _globalConfig$laborRa86 === void 0 ? void 0 : _globalConfig$laborRa86.t3_sacks) !== null && _globalConfig$laborRa85 !== void 0 ? _globalConfig$laborRa85 : '',
    onChange: e => handleLaborChange('rate10', 't3_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 3) (FC)",
    type: "number",
    value: (_globalConfig$laborRa87 = (_globalConfig$laborRa88 = globalConfig.laborRates) === null || _globalConfig$laborRa88 === void 0 || (_globalConfig$laborRa88 = _globalConfig$laborRa88.rate10) === null || _globalConfig$laborRa88 === void 0 ? void 0 : _globalConfig$laborRa88.t3_rate) !== null && _globalConfig$laborRa87 !== void 0 ? _globalConfig$laborRa87 : '',
    onChange: e => handleLaborChange('rate10', 't3_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "= Sacks (Tier 4)",
    type: "number",
    value: (_globalConfig$laborRa89 = (_globalConfig$laborRa90 = globalConfig.laborRates) === null || _globalConfig$laborRa90 === void 0 || (_globalConfig$laborRa90 = _globalConfig$laborRa90.rate10) === null || _globalConfig$laborRa90 === void 0 ? void 0 : _globalConfig$laborRa90.t4_sacks) !== null && _globalConfig$laborRa89 !== void 0 ? _globalConfig$laborRa89 : '',
    onChange: e => handleLaborChange('rate10', 't4_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Rate (Tier 4) (FC)",
    type: "number",
    value: (_globalConfig$laborRa91 = (_globalConfig$laborRa92 = globalConfig.laborRates) === null || _globalConfig$laborRa92 === void 0 || (_globalConfig$laborRa92 = _globalConfig$laborRa92.rate10) === null || _globalConfig$laborRa92 === void 0 ? void 0 : _globalConfig$laborRa92.t4_rate) !== null && _globalConfig$laborRa91 !== void 0 ? _globalConfig$laborRa91 : '',
    onChange: e => handleLaborChange('rate10', 't4_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2.4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    label: "\u2265 ".concat((_globalConfig$laborRa93 = globalConfig.laborRates) !== null && _globalConfig$laborRa93 !== void 0 && (_globalConfig$laborRa93 = _globalConfig$laborRa93.rate10) !== null && _globalConfig$laborRa93 !== void 0 && _globalConfig$laborRa93.t4_sacks ? Number(globalConfig.laborRates.rate10.t4_sacks) + 1 : 10, " Sacks Rate"),
    type: "number",
    value: (_globalConfig$laborRa94 = (_globalConfig$laborRa95 = globalConfig.laborRates) === null || _globalConfig$laborRa95 === void 0 || (_globalConfig$laborRa95 = _globalConfig$laborRa95.rate10) === null || _globalConfig$laborRa95 === void 0 ? void 0 : _globalConfig$laborRa95.t5_rate) !== null && _globalConfig$laborRa94 !== void 0 ? _globalConfig$laborRa94 : '',
    onChange: e => handleLaborChange('rate10', 't5_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 7.2
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    sx: {
      p: 4,
      mt: 3,
      borderRadius: 2,
      boxShadow: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h5",
    color: "secondary",
    fontWeight: "bold",
    sx: {
      mb: 3
    }
  }, "Phase 2: Historical Data Import (Excel)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      mb: 3
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    container: true,
    spacing: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    md: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    variant: "outlined",
    sx: {
      p: 2,
      textAlign: 'center',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    color: "primary"
  }, "Production"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "caption",
    display: "block",
    sx: {
      mb: 2
    }
  }, "Date | Machine | Operator | Block Type | Sacks | Total Blocks | Helpers")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexDirection: 'column',
      gap: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    size: "small",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Download__WEBPACK_IMPORTED_MODULE_41__/* ["default"] */ .A, null),
    onClick: () => handleDownloadTemplate('Production')
  }, "Template"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    variant: "contained",
    component: "label",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_FileUpload__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A, null),
    color: "secondary",
    fullWidth: true
  }, "Import Excel", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("input", {
    type: "file",
    hidden: true,
    accept: ".xlsx",
    onChange: e => handleExcelImport(e, 'Production')
  }))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    md: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    variant: "outlined",
    sx: {
      p: 2,
      textAlign: 'center',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    color: "primary"
  }, "Sales"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "caption",
    display: "block",
    sx: {
      mb: 2
    }
  }, "Date | Client Name | Block Type | Quantity | Unit Price")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexDirection: 'column',
      gap: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    size: "small",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Download__WEBPACK_IMPORTED_MODULE_41__/* ["default"] */ .A, null),
    onClick: () => handleDownloadTemplate('Sales')
  }, "Template"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    variant: "contained",
    component: "label",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_FileUpload__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A, null),
    color: "secondary",
    fullWidth: true
  }, "Import Excel", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("input", {
    type: "file",
    hidden: true,
    accept: ".xlsx",
    onChange: e => handleExcelImport(e, 'Sales')
  }))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    md: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    variant: "outlined",
    sx: {
      p: 2,
      textAlign: 'center',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "h6",
    color: "primary"
  }, "Damage"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "caption",
    display: "block",
    sx: {
      mb: 2
    }
  }, "Log Date | Prod Date | Machine | Block Type | Quantity")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexDirection: 'column',
      gap: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    size: "small",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Download__WEBPACK_IMPORTED_MODULE_41__/* ["default"] */ .A, null),
    onClick: () => handleDownloadTemplate('Damage')
  }, "Template"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    variant: "contained",
    component: "label",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_FileUpload__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A, null),
    color: "secondary",
    fullWidth: true
  }, "Import Excel", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("input", {
    type: "file",
    hidden: true,
    accept: ".xlsx",
    onChange: e => handleExcelImport(e, 'Damage')
  })))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "caption",
    display: "block",
    sx: {
      mt: 3,
      color: '#888'
    }
  }, "Note: Records are deduplicated automatically to prevent double entries."))))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, {
    disableEnforceFocus: true,
    disableRestoreFocus: true,
    open: openSmartCheck,
    onClose: () => setOpenSmartCheck(false),
    maxWidth: "sm",
    fullWidth: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      color: 'warning.main',
      fontWeight: 'bold'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Warning__WEBPACK_IMPORTED_MODULE_43__/* ["default"] */ .A, null), " Worker Name Smart Check"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    dividers: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "body1",
    gutterBottom: true
  }, "The following worker names in your Excel file are ", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("b", null, "not registered"), " in your system:"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#fffde7',
      borderRadius: 1,
      my: 2,
      border: '1px solid #ffe082'
    }
  }, missingWorkers.map((name, idx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .Ay, {
    key: idx
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_PersonAdd__WEBPACK_IMPORTED_MODULE_42__/* ["default"] */ .A, {
    color: "warning"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    primary: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
      fontWeight: "bold"
    }, name),
    secondary: "Not found in Employees list"
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    severity: "warning",
    sx: {
      mt: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    variant: "subtitle2",
    fontWeight: "bold"
  }, "What does this mean?"), "If you import now:", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("ul", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", null, "Earnings will be calculated for these names in the dashboard."), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", null, "But they ", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("b", null, "cannot"), " be linked to Payroll, Food, or Advances."), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", null, "Typos (e.g., \"DANIEL\" vs \"DANNY\") will create duplicate records.")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, {
    sx: {
      p: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    onClick: () => setOpenSmartCheck(false),
    color: "inherit",
    sx: {
      fontWeight: 'bold'
    }
  }, "Cancel & Fix Excel"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      flexGrow: 1
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    onClick: () => performImport(),
    variant: "contained",
    color: "warning",
    sx: {
      fontWeight: 'bold'
    }
  }, "Import Anyway"))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (BlockConfigView);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 91396
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   EY: () => (/* binding */ computeWorkerFactorySummary),
/* harmony export */   Ow: () => (/* binding */ computeRunUnitShare),
/* harmony export */   V$: () => (/* binding */ DEFAULT_LABOR_RATES),
/* harmony export */   VE: () => (/* binding */ classifyEmployeeExpenseCategory),
/* harmony export */   Vi: () => (/* binding */ resolveDamagePenaltyRate),
/* harmony export */   Yr: () => (/* binding */ computeActualPayrollPaidFC),
/* harmony export */   ZD: () => (/* binding */ computeExpectedYield),
/* harmony export */   bI: () => (/* binding */ DEFAULT_MIXER_RATE),
/* harmony export */   hw: () => (/* binding */ normalizeWorkerName),
/* harmony export */   lq: () => (/* binding */ findProductForRecord),
/* harmony export */   mr: () => (/* binding */ DEFAULT_POS_RATE),
/* harmony export */   oK: () => (/* binding */ resolveMixerRate),
/* harmony export */   qy: () => (/* binding */ uniqueFactoryById),
/* harmony export */   tY: () => (/* binding */ pickActiveBlockConfig),
/* harmony export */   uX: () => (/* binding */ parseFactoryDate),
/* harmony export */   wh: () => (/* binding */ calculateWorkerShare)
/* harmony export */ });
/* unused harmony exports DEFAULT_DAMAGE_RATE, isDateInRange */
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(90445);
/* harmony import */ var dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_1__);
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
;

dayjs__WEBPACK_IMPORTED_MODULE_0___default().extend((dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_1___default()));
var DEFAULT_MIXER_RATE = 300;
var DEFAULT_DAMAGE_RATE = 3000;
var DEFAULT_POS_RATE = 2800;
var DEFAULT_LABOR_RATES = {
  rate50_33: {
    perSack: 10000
  },
  rate20: {
    t1_sacks: 6,
    t1_rate: 9000,
    t2_sacks: 7,
    t2_rate: 16500,
    t3_sacks: 8,
    t3_rate: 19000,
    t4_sacks: 12,
    t4_rate: 21500,
    t5_rate: 24500
  },
  rate15: {
    t1_sacks: 5,
    t1_rate: 9000,
    t2_sacks: 6,
    t2_rate: 16500,
    t3_sacks: 7,
    t3_rate: 19000,
    t4_sacks: 11,
    t4_rate: 21500,
    t5_rate: 24500
  },
  rate14: {
    t1_sacks: 6,
    t1_rate: 9000,
    t2_sacks: 7,
    t2_rate: 16500,
    t3_sacks: 8,
    t3_rate: 19000,
    t4_sacks: 9,
    t4_rate: 21500,
    t5_rate: 24500
  },
  rate12: {
    t1_sacks: 6,
    t1_rate: 9000,
    t2_sacks: 7,
    t2_rate: 16500,
    t3_sacks: 8,
    t3_rate: 19000,
    t4_sacks: 9,
    t4_rate: 21500,
    t5_rate: 24500
  },
  rate10: {
    t1_sacks: 6,
    t1_rate: 9000,
    t2_sacks: 7,
    t2_rate: 16500,
    t3_sacks: 8,
    t3_rate: 19000,
    t4_sacks: 9,
    t4_rate: 21500,
    t5_rate: 24500
  },
  rate10_14_12: {
    t1_sacks: 6,
    t1_rate: 9000,
    t2_sacks: 7,
    t2_rate: 16500,
    t3_sacks: 8,
    t3_rate: 19000,
    t4_sacks: 9,
    t4_rate: 21500,
    t5_rate: 24500
  }
};
function pickActiveBlockConfig(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  return arr.find(c => c && c.blockType === 'GLOBAL') || arr[0];
}
function findProductForRecord(products, record) {
  if (!Array.isArray(products) || products.length === 0 || !record) return null;
  if (record.productId) {
    var byId = products.find(p => String(p._id) === String(record.productId));
    if (byId) return byId;
  }
  var targetName = String(record.blockType || record.name || '').trim().toUpperCase();
  if (!targetName) return null;
  return products.find(p => String(p.name || '').trim().toUpperCase() === targetName) || products.find(p => String(p.legacyBlockType || '').trim().toUpperCase() === targetName) || null;
}
function computeExpectedYield(product, sacksUsed) {
  var sacks = Number(sacksUsed) || 0;
  if (!product || sacks <= 0) return {
    min: 0,
    max: 0
  };
  var minPerBatch = Math.max(0, Number(product.expectedYieldMin) || 0);
  var maxPerBatch = Math.max(minPerBatch, Number(product.expectedYieldMax) || minPerBatch);
  return {
    min: Math.round(minPerBatch * sacks),
    max: Math.round(maxPerBatch * sacks)
  };
}
function parseFactoryDate(d) {
  if (!d) return dayjs__WEBPACK_IMPORTED_MODULE_0___default()(null);
  if (typeof d === 'string') {
    var formats = ['YYYY-MM-DD', 'DD/MM/YYYY', 'D/M/YYYY', 'DD-MM-YYYY', 'DD/MM/YY', 'D/M/YY', 'YYYY-MM-DDTHH:mm:ss.SSSZ'];
    var parsed = dayjs__WEBPACK_IMPORTED_MODULE_0___default()(d, formats, true);
    if (!parsed.isValid()) parsed = dayjs__WEBPACK_IMPORTED_MODULE_0___default()(d);
    return parsed;
  }
  return dayjs__WEBPACK_IMPORTED_MODULE_0___default()(d);
}
function normalizeWorkerName(n) {
  if (!n) return '';
  var s = n.toString().trim().toUpperCase();
  if (s.endsWith(' FC')) s = s.substring(0, s.length - 3).trim();
  return s.replace(/\s+/g, ' ');
}
function uniqueFactoryById(arr) {
  if (!Array.isArray(arr)) return [];
  var seen = new Set();
  return arr.filter(it => {
    if (!it) return false;
    var id = it._id || it.id || (it.payNumber ? "PAY_".concat(it.payNumber) : null) || (it.expenseNumber ? "EXP_".concat(it.expenseNumber) : null) || (it.idInfo ? "INF_".concat(it.idInfo) : null) || (it.projectNumber ? "PRJ_".concat(it.projectNumber) : null) || (it.invoiceNumber ? "INV_".concat(it.invoiceNumber) : null) || (it.factureNumber ? "FAC_".concat(it.factureNumber) : null) || (it.paymentNumber ? "PMT_".concat(it.paymentNumber) : null) || (it.employeeId ? "EMP_".concat(it.employeeId) : null) || "".concat(it.date, "_").concat(it.machineNo, "_").concat(it.blockType, "_").concat(it.workerName || it.operatorName || '');
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
function isDateInRange(dateStr, fromD, toD) {
  var d = parseFactoryDate(dateStr);
  if (!d.isValid() || !fromD || !toD) return false;
  var start = dayjs__WEBPACK_IMPORTED_MODULE_0___default()(fromD).startOf('day');
  var end = dayjs__WEBPACK_IMPORTED_MODULE_0___default()(toD).endOf('day');
  if (!start.isValid() || !end.isValid() || start.isAfter(end)) return false;
  return (d.isSame(start, 'day') || d.isAfter(start)) && (d.isSame(end, 'day') || d.isBefore(end));
}
function evaluateTieredFullShare(tiers, sacksUsed) {
  if (!tiers) return 0;
  var sacks = Number(sacksUsed) || 0;
  if (sacks <= 0) return 0;
  if (sacks <= (Number(tiers.t1_sacks) || 0)) return (Number(tiers.t1_rate) || 0) * sacks;
  if (sacks <= (Number(tiers.t2_sacks) || 0)) return Number(tiers.t2_rate) || 0;
  if (sacks <= (Number(tiers.t3_sacks) || 0)) return Number(tiers.t3_rate) || 0;
  if (sacks <= (Number(tiers.t4_sacks) || 0)) return Number(tiers.t4_rate) || 0;
  return Number(tiers.t5_rate || tiers.t4_rate || 0);
}
function calculateWorkerShare(typeStr, sacksUsed) {
  var standardSpots = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 3;
  var isHalfDay = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : false;
  var laborRates = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : DEFAULT_LABOR_RATES;
  var productDoc = arguments.length > 5 && arguments[5] !== undefined ? arguments[5] : null;
  var totalUnits = arguments.length > 6 && arguments[6] !== undefined ? arguments[6] : 0;
  var spots = Math.max(1, Number((productDoc === null || productDoc === void 0 ? void 0 : productDoc.standardSpots) || standardSpots || 3));
  var sacks = Number(sacksUsed) || 0;

  // Dynamic FactoryProduct pricing rules take priority when available
  if (productDoc) {
    var _fullShare = 0;
    if (productDoc.laborPricingMode === 'per_sack') {
      _fullShare = sacks * (Number(productDoc.perSackRateFC) || 0) / spots;
    } else if (productDoc.laborPricingMode === 'per_unit') {
      _fullShare = (Number(totalUnits) || 0) * (Number(productDoc.perUnitRateFC) || 0) / spots;
    } else {
      _fullShare = evaluateTieredFullShare(productDoc.laborTiers, sacks);
    }
    return isHalfDay ? _fullShare / 2 : _fullShare;
  }

  // Legacy blockType fallback
  var rates = laborRates || DEFAULT_LABOR_RATES;
  var t = String(typeStr || '');
  if (t.includes('50') || t.includes('33')) {
    var r50 = rates.rate50_33 || {
      perSack: 10000
    };
    var _fullShare2 = sacks * (Number(r50.perSack) || 0) / spots;
    return isHalfDay ? _fullShare2 / 2 : _fullShare2;
  }
  var r = null;
  if (t.includes('20')) r = rates.rate20;else if (t.includes('15')) r = rates.rate15;else if (t.includes('14')) r = rates.rate14 || rates.rate10_14_12;else if (t.includes('12')) r = rates.rate12 || rates.rate10_14_12;else if (t.includes('10')) r = rates.rate10 || rates.rate10_14_12;else r = rates.rate10_14_12 || rates.rate10;
  var fullShare = evaluateTieredFullShare(r, sacks);
  return isHalfDay ? fullShare / 2 : fullShare;
}
function computeRunUnitShare(run, weightedCrewCount) {
  var laborRates = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : DEFAULT_LABOR_RATES;
  var products = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : [];
  var productDoc = findProductForRecord(products, run);
  var standardSpots = Number(productDoc === null || productDoc === void 0 ? void 0 : productDoc.standardSpots) || 3;
  if (run.laborPot !== undefined && run.laborPot !== null && Number(run.laborPot) > 0) {
    var calculatedUnit = calculateWorkerShare(run.blockType, run.sacksUsed, standardSpots, false, laborRates, productDoc, run.totalBlocks);
    var oldSchemaDiff = Math.abs(Number(run.laborPot) - (weightedCrewCount + 1) * calculatedUnit);
    var newSchemaDiff = Math.abs(Number(run.laborPot) - weightedCrewCount * calculatedUnit);
    if (newSchemaDiff <= oldSchemaDiff) {
      return Number(run.laborPot) / Math.max(weightedCrewCount, 0.5);
    }
    return Number(run.laborPot) / (weightedCrewCount + 1);
  }
  return calculateWorkerShare(run.blockType, run.sacksUsed, standardSpots, false, laborRates, productDoc, run.totalBlocks);
}
function resolveMixerRate(mixerRecord, _dateStr, config) {
  if ((mixerRecord === null || mixerRecord === void 0 ? void 0 : mixerRecord.mixerRatePerSack) !== undefined && (mixerRecord === null || mixerRecord === void 0 ? void 0 : mixerRecord.mixerRatePerSack) !== null && Number(mixerRecord.mixerRatePerSack) > 0) {
    return Number(mixerRecord.mixerRatePerSack);
  }
  if ((config === null || config === void 0 ? void 0 : config.mixerRatePerSack) !== undefined && (config === null || config === void 0 ? void 0 : config.mixerRatePerSack) !== null && Number(config.mixerRatePerSack) > 0) {
    return Number(config.mixerRatePerSack);
  }
  return DEFAULT_MIXER_RATE;
}
function resolveDamagePenaltyRate(damageRecord, config) {
  var productDoc = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : null;
  if ((damageRecord === null || damageRecord === void 0 ? void 0 : damageRecord.damageRate) !== undefined && (damageRecord === null || damageRecord === void 0 ? void 0 : damageRecord.damageRate) !== null && Number(damageRecord.damageRate) > 0) {
    return Number(damageRecord.damageRate);
  }
  if ((productDoc === null || productDoc === void 0 ? void 0 : productDoc.damagePenaltyFC) !== undefined && (productDoc === null || productDoc === void 0 ? void 0 : productDoc.damagePenaltyFC) !== null && Number(productDoc.damagePenaltyFC) > 0) {
    return Number(productDoc.damagePenaltyFC);
  }
  if ((config === null || config === void 0 ? void 0 : config.damageRate) !== undefined && (config === null || config === void 0 ? void 0 : config.damageRate) !== null && Number(config.damageRate) > 0) {
    return Number(config.damageRate);
  }
  return DEFAULT_DAMAGE_RATE;
}
function classifyEmployeeExpenseCategory(catStr) {
  var cat = String(catStr || '').toUpperCase();
  if (!cat) return null;
  if (cat.includes('FOOD') || cat.includes('NOURRITURE')) return 'food';
  if (cat.includes('ADVANCED') || cat.includes('ACCOMPTE') || cat.includes('AVANCE')) return 'advances';
  if (cat.includes('TRANSPORT')) return 'transport';
  if (cat.includes('LOAN') || cat.includes('PRET')) return 'loan';
  if (cat.includes('ITEM LOST') || cat.includes('LOST') || cat.includes('PERDU') || cat.includes('DEDUCTION')) return 'lost';
  if (cat.includes('BONUS') || cat.includes('PRIME') || cat.includes('RECOMPENSE')) return 'bonus';
  return null;
}
function computeActualPayrollPaidFC(pr) {
  if (!pr) return 0;
  var status = String(pr.status || '').trim();
  if (status === 'UnPaid') return 0;
  var rate = Number(pr.rate) > 0 ? Number(pr.rate) : DEFAULT_POS_RATE;
  var payFC = Number(pr.amountPayFC) || 0;
  var payUSD = Number(pr.amountPayUSD) || 0;
  if (payFC > 0 || payUSD > 0) {
    return payFC + payUSD * rate;
  }
  // Legacy Paid records created before amountPayFC/amountPayUSD existed
  if (status === 'Paid') {
    return Number(pr.totalNet || pr.totalPaid || 0);
  }
  return 0;
}
function computeWorkerFactorySummary(_ref) {
  var targetName = _ref.targetName,
    fromD = _ref.fromD,
    toD = _ref.toD,
    _ref$allRuns = _ref.allRuns,
    allRuns = _ref$allRuns === void 0 ? [] : _ref$allRuns,
    _ref$allDamages = _ref.allDamages,
    allDamages = _ref$allDamages === void 0 ? [] : _ref$allDamages,
    _ref$allMixer = _ref.allMixer,
    allMixer = _ref$allMixer === void 0 ? [] : _ref$allMixer,
    _ref$config = _ref.config,
    config = _ref$config === void 0 ? null : _ref$config,
    _ref$products = _ref.products,
    products = _ref$products === void 0 ? [] : _ref$products;
  var normTarget = normalizeWorkerName(targetName);
  if (!normTarget) return {
    earned: 0,
    damageDeduction: 0,
    runs: [],
    damages: []
  };
  var rates = (config === null || config === void 0 ? void 0 : config.laborRates) || DEFAULT_LABOR_RATES;
  var uniqRunsAll = uniqueFactoryById(allRuns);
  var hasRange = Boolean(fromD && toD);
  var runsInRange = hasRange ? uniqRunsAll.filter(r => isDateInRange(r.date, fromD, toD)) : uniqRunsAll;
  var damagesInRange = uniqueFactoryById(allDamages).filter(d => hasRange ? isDateInRange(d.productionDate || d.date, fromD, toD) : true);
  var mixersInRange = (Array.isArray(allMixer) ? allMixer : []).filter(m => hasRange ? isDateInRange(m.date, fromD, toD) : true);

  // Pre-index runs by ID and by YYYY-MM-DD for O(1) lookups
  var runsById = new Map();
  var sacksByDate = new Map();
  uniqRunsAll.forEach(r => {
    if (r._id) runsById.set(String(r._id), r);
    var dk = parseFactoryDate(r.date).format('YYYY-MM-DD');
    if (dk && dk !== 'Invalid Date') {
      sacksByDate.set(dk, (sacksByDate.get(dk) || 0) + (parseInt(r.sacksUsed, 10) || 0));
    }
  });
  var earned = 0;
  var workerRuns = [];
  runsInRange.forEach(run => {
    var workersList = [{
      name: run.operatorName,
      half: Boolean(run.halfDayOperator)
    }, {
      name: run.helper1,
      half: Boolean(run.halfDayHelper1)
    }, {
      name: run.helper2,
      half: Boolean(run.halfDayHelper2)
    }, {
      name: run.helper3,
      half: Boolean(run.halfDayHelper3)
    }].filter(w => w.name);
    var weightedCrewCount = workersList.reduce((sum, w) => sum + (w.half ? 0.5 : 1), 0);
    var unitShare = computeRunUnitShare(run, weightedCrewCount, rates, products);
    var myMatch = workersList.find(w => normalizeWorkerName(w.name) === normTarget);
    if (myMatch) {
      var share = myMatch.half ? unitShare / 2 : unitShare;
      earned += share;
      workerRuns.push(_objectSpread(_objectSpread({}, run), {}, {
        share,
        isHalfDay: myMatch.half,
        isMixer: false
      }));
    }
  });

  // Mixer shares
  var mixerDays = [...new Set(mixersInRange.map(m => m.date))];
  mixerDays.forEach(dateStr => {
    var dateFormatted = parseFactoryDate(dateStr).format('YYYY-MM-DD');
    var totalSacksOnDate = sacksByDate.get(dateFormatted) || 0;
    var mixersOnDate = mixersInRange.filter(m => m.date === dateStr);
    mixersOnDate.forEach(w => {
      if (w.workerName && normalizeWorkerName(w.workerName) === normTarget) {
        var mixerRate = resolveMixerRate(w, dateStr, config);
        var basePayout = totalSacksOnDate * mixerRate;
        var share = w.halfDay ? basePayout * 0.5 : basePayout;
        earned += share;
        workerRuns.push({
          date: dateStr,
          blockType: 'MIXER SHARE',
          machineNo: "Mixer Team (".concat(totalSacksOnDate, " sks)"),
          sacksUsed: totalSacksOnDate,
          share,
          isMixer: true,
          isHalfDay: Boolean(w.halfDay)
        });
      }
    });
  });

  // Damage deductions — prioritize exact productionId match, fallback to (machineNo, blockType, date)
  var damageDeduction = 0;
  var workerDamages = [];
  damagesInRange.forEach(d => {
    var matchRun = d.productionId ? runsById.get(String(d.productionId)) : null;
    if (!matchRun) {
      matchRun = uniqRunsAll.find(r => String(r.machineNo || '').trim() === String(d.machineNo || '').trim() && String(r.blockType || '').trim().toUpperCase() === String(d.blockType || '').trim().toUpperCase() && parseFactoryDate(r.date).isSame(parseFactoryDate(d.productionDate || d.date), 'day'));
    }
    if (matchRun) {
      var workers = [matchRun.operatorName, matchRun.helper1, matchRun.helper2, matchRun.helper3].filter(Boolean);
      if (workers.length > 0 && workers.map(n => normalizeWorkerName(n)).includes(normTarget)) {
        var productDoc = findProductForRecord(products, d);
        var penaltyRate = resolveDamagePenaltyRate(d, config, productDoc);
        var share = (Number(d.damagedBlocks) || 0) * penaltyRate / workers.length;
        damageDeduction += share;
        workerDamages.push(_objectSpread(_objectSpread({}, d), {}, {
          share
        }));
      }
    }
  });
  return {
    earned,
    damageDeduction,
    runs: workerRuns,
    damages: workerDamages
  };
}

/***/ }

}]);