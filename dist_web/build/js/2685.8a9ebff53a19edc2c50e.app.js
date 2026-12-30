"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[2685],{

/***/ 12092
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
  d: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
}), 'Clear');

/***/ },

/***/ 3289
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
  d: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1M8 13h8v-2H8zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5"
}), 'Link');

/***/ },

/***/ 45234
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
  d: "M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3m-3 11H8v-5h8zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1m-1-9H6v4h12z"
}), 'Print');

/***/ },

/***/ 22685
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(47767);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(86701);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var react_to_print__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(57240);
/* harmony import */ var react_to_print__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(react_to_print__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(13561);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(97834);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(82022);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(73896);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(73357);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(33198);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(64137);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(96627);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(86798);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(70691);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(43884);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(56655);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(77037);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(46831);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(22477);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(58763);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(14519);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(8532);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(71543);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(49799);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(11848);
/* harmony import */ var _mui_material_AppBar__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(89828);
/* harmony import */ var _mui_material_Drawer__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(88248);
/* harmony import */ var _mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(62274);
/* harmony import */ var _mui_icons_material_ChevronLeft__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(8451);
/* harmony import */ var _mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(16718);
/* harmony import */ var _mui_icons_material_Visibility__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(5673);
/* harmony import */ var _mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(28597);
/* harmony import */ var _mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_40__ = __webpack_require__(67034);
/* harmony import */ var _mui_icons_material_Print__WEBPACK_IMPORTED_MODULE_41__ = __webpack_require__(45234);
/* harmony import */ var _mui_icons_material_Search__WEBPACK_IMPORTED_MODULE_42__ = __webpack_require__(64745);
/* harmony import */ var _mui_icons_material_Link__WEBPACK_IMPORTED_MODULE_43__ = __webpack_require__(3289);
/* harmony import */ var _mui_icons_material_BuildCircle__WEBPACK_IMPORTED_MODULE_44__ = __webpack_require__(73553);
/* harmony import */ var _mui_icons_material_Clear__WEBPACK_IMPORTED_MODULE_45__ = __webpack_require__(12092);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_46__ = __webpack_require__(32005);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_47__ = __webpack_require__(71510);
/* harmony import */ var _utils_apiCache__WEBPACK_IMPORTED_MODULE_48__ = __webpack_require__(46986);
/* harmony import */ var _utils_permissionUtils__WEBPACK_IMPORTED_MODULE_49__ = __webpack_require__(13266);
/* harmony import */ var _utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_50__ = __webpack_require__(61667);
/* harmony import */ var _utils_isMobile__WEBPACK_IMPORTED_MODULE_51__ = __webpack_require__(2650);
/* harmony import */ var _component_SidebarDashE2__WEBPACK_IMPORTED_MODULE_52__ = __webpack_require__(34687);
/* harmony import */ var _NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_53__ = __webpack_require__(95236);
/* harmony import */ var _MessageAdminView__WEBPACK_IMPORTED_MODULE_54__ = __webpack_require__(83818);
/* harmony import */ var _component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_55__ = __webpack_require__(40301);
/* harmony import */ var _component_PrintHeader__WEBPACK_IMPORTED_MODULE_56__ = __webpack_require__(77438);
/* harmony import */ var _component_PrintFooter__WEBPACK_IMPORTED_MODULE_57__ = __webpack_require__(61296);
/* harmony import */ var _hooks_useLayoutConfig__WEBPACK_IMPORTED_MODULE_58__ = __webpack_require__(16666);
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
var AppBar = (0,_mui_material__WEBPACK_IMPORTED_MODULE_32__/* ["default"] */ .Ay)(_mui_material_AppBar__WEBPACK_IMPORTED_MODULE_33__/* ["default"] */ .A, {
  shouldForwardProp: prop => prop !== 'open'
})(_ref => {
  var theme = _ref.theme,
    open = _ref.open;
  return _objectSpread({
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen
    })
  }, open && {
    marginLeft: drawerWidth,
    width: "calc(100% - ".concat(drawerWidth, "px)"),
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen
    })
  });
});
var Drawer = (0,_mui_material__WEBPACK_IMPORTED_MODULE_32__/* ["default"] */ .Ay)(_mui_material_Drawer__WEBPACK_IMPORTED_MODULE_34__/* ["default"] */ .Ay, {
  shouldForwardProp: prop => prop !== 'open'
})(_ref2 => {
  var theme = _ref2.theme,
    open = _ref2.open;
  return {
    '& .MuiDrawer-paper': _objectSpread({
      position: 'relative',
      whiteSpace: 'nowrap',
      width: drawerWidth,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen
      }),
      boxSizing: 'border-box'
    }, !open && {
      overflowX: 'hidden',
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen
      }),
      width: theme.spacing(7),
      [theme.breakpoints.up('sm')]: {
        width: theme.spacing(9)
      }
    })
  };
});
var STATUS_COLORS = {
  Completed: {
    bg: '#dcfce7',
    color: '#166534'
  },
  'In Progress': {
    bg: '#dbeafe',
    color: '#1d4ed8'
  },
  'Needs Follow-up / Parts': {
    bg: '#fef3c7',
    color: '#b45309'
  },
  Rescheduled: {
    bg: '#f3e8ff',
    color: '#7e22ce'
  }
};
function getLinkedTargetPath(category, recordId) {
  if (!recordId) return null;
  if (category === 'maintenance') return "/MaintenanceViewInformation/".concat(recordId);
  if (category === 'project') return "/ProjectViewInformation/".concat(recordId);
  if (category === 'invoice') return "/InvoiceViewAdminAll/".concat(recordId);
  return null;
}
function TechnicianDailyReportView() {
  var _user$data2, _user$data5, _user$data6, _user$data9, _user$data0, _user$data1, _user$data10, _user$data11;
  var navigate = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_1__/* .useNavigate */ .Zp)();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_5__/* .useDispatch */ .wA)();
  var isMobile = (0,_utils_isMobile__WEBPACK_IMPORTED_MODULE_51__/* .useIsMobile */ .al)();
  var user = (0,react_redux__WEBPACK_IMPORTED_MODULE_5__/* .useSelector */ .d4)(_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_46__/* .selectCurrentUser */ .xu);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState2 = _slicedToArray(_useState, 2),
    openDrawer = _useState2[0],
    setOpenDrawer = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState4 = _slicedToArray(_useState3, 2),
    grantAccessDoc = _useState4[0],
    setGrantAccessDoc = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState6 = _slicedToArray(_useState5, 2),
    reports = _useState6[0],
    setReports = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState8 = _slicedToArray(_useState7, 2),
    loading = _useState8[0],
    setLoading = _useState8[1];

  // Strictly follow the top-bar active branch (Rule 199)
  var readTopBarBranch = () => {
    var saved = localStorage.getItem('selectedBranch');
    return saved && saved !== 'ALL' && saved !== 'All' ? saved : 'HQ';
  };
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(readTopBarBranch),
    _useState0 = _slicedToArray(_useState9, 2),
    activeBranch = _useState0[0],
    setActiveBranch = _useState0[1];

  // Filters
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState10 = _slicedToArray(_useState1, 2),
    dateFilter = _useState10[0],
    setDateFilter = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState12 = _slicedToArray(_useState11, 2),
    technicianFilter = _useState12[0],
    setTechnicianFilter = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('all'),
    _useState14 = _slicedToArray(_useState13, 2),
    categoryFilter = _useState14[0],
    setCategoryFilter = _useState14[1];
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState16 = _slicedToArray(_useState15, 2),
    searchTerm = _useState16[0],
    setSearchTerm = _useState16[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var onStorage = e => {
      if (!e || e.key === 'selectedBranch') {
        setActiveBranch(readTopBarBranch());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Preview, Print & Delete state
  var _useState17 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState18 = _slicedToArray(_useState17, 2),
    selectedReport = _useState18[0],
    setSelectedReport = _useState18[1];
  var _useState19 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState20 = _slicedToArray(_useState19, 2),
    printTargets = _useState20[0],
    setPrintTargets = _useState20[1];
  var _useState21 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState22 = _slicedToArray(_useState21, 2),
    deleteTarget = _useState22[0],
    setDeleteTarget = _useState22[1];
  var _useState23 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState24 = _slicedToArray(_useState23, 2),
    deleting = _useState24[0],
    setDeleting = _useState24[1];
  var _useLayoutConfig = (0,_hooks_useLayoutConfig__WEBPACK_IMPORTED_MODULE_58__/* ["default"] */ .Ay)(),
    buildPrintPageStyle = _useLayoutConfig.buildPrintPageStyle;
  // Always-mounted printable ref (Rule 197: never inside conditional Dialog/TabPanel)
  var printRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var triggerPrint = (0,react_to_print__WEBPACK_IMPORTED_MODULE_4__.useReactToPrint)({
    content: () => printRef.current,
    documentTitle: printTargets.length === 1 ? "Technician-Daily-Report-".concat(printTargets[0].reportCode) : "Technician-Daily-Reports-".concat(dayjs__WEBPACK_IMPORTED_MODULE_3___default()().format('YYYY-MM-DD')),
    pageStyle: buildPrintPageStyle({
      extraCss: "\n        .tdr-print-root { display: block !important; height: auto !important; max-height: none !important; overflow: visible !important; }\n        .tdr-print-card { page-break-inside: avoid !important; break-inside: avoid !important; }\n        .tdr-print-entry { page-break-inside: avoid !important; break-inside: avoid !important; }\n      "
    })
  });

  // Hydrate Redux user if needed
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var _user$data;
    var storesUserId = localStorage.getItem('user');
    if (storesUserId && !(user !== null && user !== void 0 && (_user$data = user.data) !== null && _user$data !== void 0 && _user$data.id)) {
      axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_47__/* .ENDPOINT_URL */ .m, "/get-employeeuser/").concat(storesUserId)).then(res => {
        var _res$data;
        var d = res === null || res === void 0 || (_res$data = res.data) === null || _res$data === void 0 ? void 0 : _res$data.data;
        if (d) dispatch((0,_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_46__/* .setUser */ .gV)({
          userName: d.employeeName,
          role: d.role,
          id: d._id
        }));
      }).catch(() => {});
    }
  }, [dispatch, user === null || user === void 0 || (_user$data2 = user.data) === null || _user$data2 === void 0 ? void 0 : _user$data2.id]);

  // Load Grant Access
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var fetchMeta = /*#__PURE__*/function () {
      var _ref3 = _asyncToGenerator(function* () {
        try {
          var _grantRes$data;
          var storedUserId = localStorage.getItem('user');
          var grantRes = yield (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_48__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_47__/* .ENDPOINT_URL */ .m, "/grantAccess")).catch(() => ({
            data: {
              data: []
            }
          }));
          var list = (grantRes === null || grantRes === void 0 || (_grantRes$data = grantRes.data) === null || _grantRes$data === void 0 ? void 0 : _grantRes$data.data) || [];
          var matched = list.find(row => {
            var _user$data3, _user$data4;
            return row.userID === ((user === null || user === void 0 || (_user$data3 = user.data) === null || _user$data3 === void 0 ? void 0 : _user$data3.id) || storedUserId) || (row.employeeName || '').trim().toLowerCase() === ((user === null || user === void 0 || (_user$data4 = user.data) === null || _user$data4 === void 0 ? void 0 : _user$data4.userName) || '').trim().toLowerCase();
          });
          setGrantAccessDoc(matched || null);
        } catch (err) {
          console.error('Error loading TDR view metadata:', err);
        }
      });
      return function fetchMeta() {
        return _ref3.apply(this, arguments);
      };
    }();
    fetchMeta();
  }, [user === null || user === void 0 || (_user$data5 = user.data) === null || _user$data5 === void 0 ? void 0 : _user$data5.id, user === null || user === void 0 || (_user$data6 = user.data) === null || _user$data6 === void 0 ? void 0 : _user$data6.userName]);
  var tdrPerms = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => (0,_utils_permissionUtils__WEBPACK_IMPORTED_MODULE_49__/* .getTechnicianDailyReportPermissions */ .yC)((user === null || user === void 0 ? void 0 : user.data) || user, grantAccessDoc), [user, grantAccessDoc]);
  var fetchReports = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(/*#__PURE__*/_asyncToGenerator(function* () {
    try {
      var _res$data2;
      setLoading(true);
      var params = new URLSearchParams();
      if (dateFilter) params.set('date', dateFilter);
      if (technicianFilter.trim()) params.set('technicianName', technicianFilter.trim());
      if (activeBranch) params.set('branch', activeBranch);
      if (categoryFilter && categoryFilter !== 'all') params.set('linkedModule', categoryFilter);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      params.set('limit', '100');
      var res = yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_47__/* .ENDPOINT_URL */ .m, "/technician-daily-reports?").concat(params.toString()));
      var rawList = Array.isArray(res === null || res === void 0 || (_res$data2 = res.data) === null || _res$data2 === void 0 ? void 0 : _res$data2.data) ? res.data.data : [];
      if (tdrPerms.canViewAll) {
        setReports(rawList);
      } else {
        var _user$data7, _user$data8;
        var myId = String((user === null || user === void 0 || (_user$data7 = user.data) === null || _user$data7 === void 0 ? void 0 : _user$data7.id) || localStorage.getItem('user') || '').trim();
        var myNameLower = String((user === null || user === void 0 || (_user$data8 = user.data) === null || _user$data8 === void 0 ? void 0 : _user$data8.userName) || '').trim().toLowerCase();
        setReports(rawList.filter(r => {
          if (!r) return false;
          if (myId && r.createdByUserId && String(r.createdByUserId).trim() === myId) return true;
          if (myId && r.technicianId && String(r.technicianId).trim() === myId) return true;
          if (myNameLower && String(r.createdBy || '').trim().toLowerCase() === myNameLower) return true;
          if (myNameLower && String(r.technicianName || '').trim().toLowerCase() === myNameLower) return true;
          return false;
        }));
      }
    } catch (err) {
      console.error('Error fetching Technician Daily Reports:', err);
      setReports([]);
    } finally {
      setLoading(false);
    }
  }), [dateFilter, technicianFilter, activeBranch, categoryFilter, searchTerm, tdrPerms.canViewAll, user === null || user === void 0 || (_user$data9 = user.data) === null || _user$data9 === void 0 ? void 0 : _user$data9.id, user === null || user === void 0 || (_user$data0 = user.data) === null || _user$data0 === void 0 ? void 0 : _user$data0.userName]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var timer = setTimeout(() => {
      fetchReports();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchReports]);
  var handlePrintSingle = report => {
    setPrintTargets([report]);
    setTimeout(() => triggerPrint(), 120);
  };
  var handlePrintAllFiltered = () => {
    if (!reports.length) return;
    setPrintTargets(reports);
    setTimeout(() => triggerPrint(), 120);
  };
  var handleDeleteConfirm = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(function* () {
      if (!(deleteTarget !== null && deleteTarget !== void 0 && deleteTarget._id)) return;
      try {
        setDeleting(true);
        yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.delete("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_47__/* .ENDPOINT_URL */ .m, "/technician-daily-reports/").concat(deleteTarget._id));
        setReports(prev => prev.filter(r => r._id !== deleteTarget._id));
        setDeleteTarget(null);
      } catch (err) {
        console.error('Error deleting TDR:', err);
      } finally {
        setDeleting(false);
      }
    });
    return function handleDeleteConfirm() {
      return _ref5.apply(this, arguments);
    };
  }();
  var handleClearFilters = () => {
    setDateFilter('');
    setTechnicianFilter('');
    setCategoryFilter('all');
    setSearchTerm('');
  };
  var handleLogout = () => {
    localStorage.removeItem('user');
    dispatch((0,_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_46__/* .logOut */ .je)());
    navigate('/');
  };
  var mainContent = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    maxWidth: "xl",
    sx: {
      py: isMobile ? 1.5 : 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 2,
      flexWrap: 'wrap',
      gap: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      gap: 1.2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_BuildCircle__WEBPACK_IMPORTED_MODULE_44__/* ["default"] */ .A, {
    sx: {
      color: '#30368a',
      fontSize: 28
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "h5",
    sx: {
      fontWeight: 700,
      color: '#1e293b',
      lineHeight: 1.2
    }
  }, "Technician Daily Reports"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "caption",
    color: "text.secondary"
  }, "Daily field job logs linked to Maintenance (M-), Projects (P-), Invoices (INV-), and Other tasks"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      flexWrap: 'wrap',
      alignItems: 'center'
    }
  }, !tdrPerms.canViewAll && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    label: "My Reports Only",
    size: "small",
    sx: {
      bgcolor: '#fef3c7',
      color: '#92400e',
      fontWeight: 700
    }
  }), tdrPerms.canView && reports.length > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "outlined",
    size: "small",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Print__WEBPACK_IMPORTED_MODULE_41__/* ["default"] */ .A, null),
    onClick: handlePrintAllFiltered
  }, "Print Filtered (", reports.length, ")"), tdrPerms.canCreate && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "contained",
    size: "small",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_37__/* ["default"] */ .A, null),
    sx: {
      bgcolor: '#30368a',
      '&:hover': {
        bgcolor: '#23286b'
      }
    },
    onClick: () => navigate('/TechnicianDailyReportForm')
  }, "New Daily Report"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    sx: {
      p: 2,
      mb: 2.5,
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    container: true,
    spacing: 1.5,
    alignItems: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6,
    md: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    label: "Date",
    type: "date",
    size: "small",
    fullWidth: true,
    value: dateFilter,
    onChange: e => setDateFilter(e.target.value),
    InputLabelProps: {
      shrink: true
    }
  })), tdrPerms.canViewAll && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6,
    md: 2.5
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    label: "Technician",
    size: "small",
    fullWidth: true,
    placeholder: "Name...",
    value: technicianFilter,
    onChange: e => setTechnicianFilter(e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6,
    md: 2.5
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    select: true,
    label: "Category",
    size: "small",
    fullWidth: true,
    value: categoryFilter,
    onChange: e => setCategoryFilter(e.target.value)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    value: "all"
  }, "All Categories"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    value: "maintenance"
  }, "Maintenance (M-)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    value: "project"
  }, "Project (P-)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    value: "invoice"
  }, "Invoice (INV-)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    value: "other"
  }, "Others"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 9,
    md: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    size: "small",
    fullWidth: true,
    placeholder: "Search TDR-#, M-#, P-#, INV-#, client, work...",
    value: searchTerm,
    onChange: e => setSearchTerm(e.target.value),
    InputProps: {
      startAdornment: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Search__WEBPACK_IMPORTED_MODULE_42__/* ["default"] */ .A, {
        sx: {
          color: '#94a3b8',
          mr: 0.5,
          fontSize: 19
        }
      })
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3,
    md: 1
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    size: "small",
    variant: "text",
    color: "inherit",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Clear__WEBPACK_IMPORTED_MODULE_45__/* ["default"] */ .A, null),
    onClick: handleClearFilters,
    fullWidth: true
  }, "Reset")))), isMobile ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexDirection: 'column',
      gap: 1.5,
      pb: 3
    }
  }, loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      py: 5,
      textAlign: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    size: 28
  })) : reports.length === 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    sx: {
      p: 4,
      textAlign: 'center',
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "body2",
    color: "text.secondary"
  }, "No Technician Daily Reports found for the current filters.")) : reports.map(report => {
    var entryList = Array.isArray(report.entries) ? report.entries : [];
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
      key: report._id,
      sx: {
        p: 2,
        borderRadius: 2,
        borderLeft: '4px solid #30368a'
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 0.75
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
      variant: "subtitle2",
      sx: {
        fontWeight: 800,
        color: '#30368a'
      }
    }, report.reportCode), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
      variant: "caption",
      color: "text.secondary",
      sx: {
        fontWeight: 600
      }
    }, report.reportDate ? dayjs__WEBPACK_IMPORTED_MODULE_3___default()(report.reportDate).format('DD/MM/YYYY') : '-')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
      variant: "body2",
      sx: {
        fontWeight: 700,
        mb: 1
      }
    }, report.technicianName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        flexDirection: 'column',
        gap: 0.75,
        mb: 1.25
      }
    }, entryList.map((entry, eIdx) => {
      var targetPath = getLinkedTargetPath(entry.category, entry.linkedRecordId);
      var stColor = STATUS_COLORS[entry.progressStatus] || STATUS_COLORS['In Progress'];
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
        key: eIdx,
        sx: {
          bgcolor: '#f8fafc',
          p: 1,
          borderRadius: 1.5
        }
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
        sx: {
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          flexWrap: 'wrap',
          mb: 0.4
        }
      }, entry.linkedRecordNumber ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
        icon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Link__WEBPACK_IMPORTED_MODULE_43__/* ["default"] */ .A, {
          sx: {
            fontSize: 13
          }
        }),
        label: "Linked: ".concat(entry.linkedRecordNumber),
        size: "small",
        clickable: Boolean(targetPath),
        onClick: targetPath ? () => navigate(targetPath) : undefined,
        sx: {
          bgcolor: '#eef2ff',
          color: '#30368a',
          fontWeight: 600,
          fontSize: '0.7rem',
          height: 22
        }
      }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
        label: "Other",
        size: "small",
        sx: {
          height: 20,
          fontSize: '0.68rem'
        }
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
        label: entry.progressStatus || 'In Progress',
        size: "small",
        sx: {
          bgcolor: stColor.bg,
          color: stColor.color,
          fontWeight: 600,
          fontSize: '0.68rem',
          height: 20
        }
      })), entry.customerName && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
        variant: "caption",
        sx: {
          fontWeight: 700,
          display: 'block',
          color: '#334155'
        }
      }, entry.customerName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
        variant: "caption",
        color: "text.secondary",
        sx: {
          display: 'block'
        }
      }, entry.workDone));
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 0.5,
        borderTop: '1px solid #f1f5f9',
        pt: 0.75
      }
    }, tdrPerms.canView && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      size: "small",
      color: "primary",
      onClick: () => setSelectedReport(report)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Visibility__WEBPACK_IMPORTED_MODULE_38__/* ["default"] */ .A, {
      fontSize: "small"
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      size: "small",
      onClick: () => handlePrintSingle(report)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Print__WEBPACK_IMPORTED_MODULE_41__/* ["default"] */ .A, {
      fontSize: "small"
    }))), tdrPerms.canEdit && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      size: "small",
      onClick: () => navigate("/TechnicianDailyReportForm/".concat(report._id))
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_39__/* ["default"] */ .A, {
      fontSize: "small"
    })), tdrPerms.canDelete && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      size: "small",
      color: "error",
      onClick: () => setDeleteTarget(report)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A, {
      fontSize: "small"
    }))));
  })) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    component: _mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A,
    sx: {
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#30368a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    sx: {
      color: '#fff',
      fontWeight: 700
    }
  }, "Report #"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    sx: {
      color: '#fff',
      fontWeight: 700
    }
  }, "Date"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    sx: {
      color: '#fff',
      fontWeight: 700
    }
  }, "Technician"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    sx: {
      color: '#fff',
      fontWeight: 700
    }
  }, "Branch"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    sx: {
      color: '#fff',
      fontWeight: 700
    }
  }, "Jobs & Linked Documents"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    sx: {
      color: '#fff',
      fontWeight: 700
    },
    align: "right"
  }, "Actions"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, null, loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    colSpan: 6,
    align: "center",
    sx: {
      py: 5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    size: 28
  }))) : reports.length === 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    colSpan: 6,
    align: "center",
    sx: {
      py: 5,
      color: '#64748b'
    }
  }, "No Technician Daily Reports found for the current filters.")) : reports.map(report => {
    var entryList = Array.isArray(report.entries) ? report.entries : [];
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
      key: report._id,
      hover: true
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
      sx: {
        fontWeight: 700,
        color: '#30368a',
        whiteSpace: 'nowrap'
      }
    }, report.reportCode), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
      sx: {
        whiteSpace: 'nowrap'
      }
    }, report.reportDate ? dayjs__WEBPACK_IMPORTED_MODULE_3___default()(report.reportDate).format('DD/MM/YYYY') : '-'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
      sx: {
        fontWeight: 600
      }
    }, report.technicianName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
      label: report.branch || report.branchId || 'HQ',
      size: "small",
      variant: "outlined"
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        flexDirection: 'column',
        gap: 0.75,
        py: 0.5
      }
    }, entryList.map((entry, eIdx) => {
      var targetPath = getLinkedTargetPath(entry.category, entry.linkedRecordId);
      var stColor = STATUS_COLORS[entry.progressStatus] || STATUS_COLORS['In Progress'];
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
        key: eIdx,
        sx: {
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          flexWrap: 'wrap'
        }
      }, entry.linkedRecordNumber ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
        icon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Link__WEBPACK_IMPORTED_MODULE_43__/* ["default"] */ .A, {
          sx: {
            fontSize: 14
          }
        }),
        label: "Linked: ".concat(entry.linkedRecordNumber),
        size: "small",
        clickable: Boolean(targetPath),
        onClick: targetPath ? () => navigate(targetPath) : undefined,
        sx: {
          bgcolor: '#eef2ff',
          color: '#30368a',
          fontWeight: 600,
          fontSize: '0.73rem',
          height: 22
        }
      }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
        label: "Other",
        size: "small",
        sx: {
          height: 22,
          fontSize: '0.72rem'
        }
      }), entry.customerName && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
        variant: "caption",
        sx: {
          fontWeight: 600,
          color: '#334155'
        }
      }, entry.customerName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
        label: entry.progressStatus || 'In Progress',
        size: "small",
        sx: {
          bgcolor: stColor.bg,
          color: stColor.color,
          fontWeight: 600,
          fontSize: '0.7rem',
          height: 20
        }
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
        variant: "caption",
        color: "text.secondary",
        sx: {
          maxWidth: 360,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }
      }, entry.workDone));
    }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
      align: "right",
      sx: {
        whiteSpace: 'nowrap'
      }
    }, tdrPerms.canView && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
      title: "View Details"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      size: "small",
      color: "primary",
      onClick: () => setSelectedReport(report)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Visibility__WEBPACK_IMPORTED_MODULE_38__/* ["default"] */ .A, {
      fontSize: "small"
    }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
      title: "Print A4 Report"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      size: "small",
      onClick: () => handlePrintSingle(report)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Print__WEBPACK_IMPORTED_MODULE_41__/* ["default"] */ .A, {
      fontSize: "small"
    })))), tdrPerms.canEdit && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
      title: "Edit Report"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      size: "small",
      onClick: () => navigate("/TechnicianDailyReportForm/".concat(report._id))
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_39__/* ["default"] */ .A, {
      fontSize: "small"
    }))), tdrPerms.canDelete && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
      title: "Delete Report"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      size: "small",
      color: "error",
      onClick: () => setDeleteTarget(report)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A, {
      fontSize: "small"
    })))));
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    open: Boolean(selectedReport),
    onClose: () => setSelectedReport(null),
    maxWidth: "md",
    fullWidth: true,
    disableEnforceFocus: true,
    disableRestoreFocus: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      bgcolor: '#30368a',
      color: '#fff'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", null, selectedReport === null || selectedReport === void 0 ? void 0 : selectedReport.reportCode, " \u2014 ", selectedReport === null || selectedReport === void 0 ? void 0 : selectedReport.technicianName, " (", selectedReport !== null && selectedReport !== void 0 && selectedReport.reportDate ? dayjs__WEBPACK_IMPORTED_MODULE_3___default()(selectedReport.reportDate).format('DD/MM/YYYY') : '', ")"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    size: "small",
    variant: "contained",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Print__WEBPACK_IMPORTED_MODULE_41__/* ["default"] */ .A, null),
    sx: {
      bgcolor: '#fff',
      color: '#30368a',
      '&:hover': {
        bgcolor: '#f1f5f9'
      }
    },
    onClick: () => selectedReport && handlePrintSingle(selectedReport)
  }, "Print A4")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, {
    dividers: true
  }, selectedReport && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 2,
      mb: 2,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    label: "Branch: ".concat(selectedReport.branch || selectedReport.branchId || 'HQ'),
    size: "small"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    label: "Technician: ".concat(selectedReport.technicianName),
    size: "small"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    label: "Entries: ".concat((selectedReport.entries || []).length),
    size: "small"
  })), (selectedReport.entries || []).map((entry, idx) => {
    var targetPath = getLinkedTargetPath(entry.category, entry.linkedRecordId);
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
      key: idx,
      variant: "outlined",
      sx: {
        p: 2,
        mb: 2,
        borderRadius: 2
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        flexWrap: 'wrap',
        mb: 1
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
      label: "Job #".concat(idx + 1),
      size: "small",
      sx: {
        bgcolor: '#30368a',
        color: '#fff'
      }
    }), entry.linkedRecordNumber ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
      icon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Link__WEBPACK_IMPORTED_MODULE_43__/* ["default"] */ .A, {
        sx: {
          fontSize: 14
        }
      }),
      label: "Linked: ".concat(entry.linkedRecordNumber),
      size: "small",
      clickable: Boolean(targetPath),
      onClick: targetPath ? () => {
        setSelectedReport(null);
        navigate(targetPath);
      } : undefined,
      color: "primary",
      variant: "outlined"
    }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
      label: "Other",
      size: "small"
    }), entry.customerName && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
      variant: "subtitle2",
      sx: {
        fontWeight: 700
      }
    }, entry.customerName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
      label: entry.progressStatus || 'In Progress',
      size: "small"
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
      variant: "body2",
      sx: {
        whiteSpace: 'pre-wrap',
        mb: 1
      }
    }, entry.workDone), entry.materialsNote && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
      variant: "caption",
      color: "text.secondary",
      display: "block",
      sx: {
        mb: 1
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Materials Note:"), " ", entry.materialsNote), Array.isArray(entry.photos) && entry.photos.length > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        gap: 1,
        flexWrap: 'wrap',
        mt: 1
      }
    }, entry.photos.map((url, pIdx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("img", {
      key: pIdx,
      src: (0,_utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_50__/* .resolveInspectionPhotoUrl */ .sF)(url),
      alt: "Photo ".concat(pIdx + 1),
      style: {
        width: 110,
        height: 110,
        objectFit: 'cover',
        borderRadius: 6,
        border: '1px solid #cbd5e1'
      }
    }))));
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    onClick: () => setSelectedReport(null)
  }, "Close"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    open: Boolean(deleteTarget),
    onClose: () => !deleting && setDeleteTarget(null),
    disableEnforceFocus: true,
    disableRestoreFocus: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, null, "Delete Daily Report?"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "body2"
  }, "Are you sure you want to delete ", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, deleteTarget === null || deleteTarget === void 0 ? void 0 : deleteTarget.reportCode), "? Parent Maintenance, Project, and Invoice records will not be affected.")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    onClick: () => setDeleteTarget(null),
    disabled: deleting
  }, "Cancel"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    color: "error",
    variant: "contained",
    onClick: handleDeleteConfirm,
    disabled: deleting
  }, deleting ? 'Deleting...' : 'Delete'))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'none',
      '@media print': {
        display: 'block'
      }
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    ref: printRef,
    className: "tdr-print-root",
    style: {
      padding: '4mm',
      backgroundColor: '#ffffff',
      color: '#0f172a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_PrintHeader__WEBPACK_IMPORTED_MODULE_56__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 14,
      borderBottom: '2px solid #30368a',
      paddingBottom: 6
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("h2", {
    style: {
      margin: 0,
      color: '#30368a',
      fontSize: 18
    }
  }, "TECHNICIAN DAILY REPORT"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      fontSize: 11,
      color: '#475569'
    }
  }, "Printed: ", dayjs__WEBPACK_IMPORTED_MODULE_3___default()().format('DD/MM/YYYY HH:mm'), " \u2022 Total Reports: ", printTargets.length)), printTargets.map(rep => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    key: rep._id,
    className: "tdr-print-card",
    style: {
      border: '1px solid #cbd5e1',
      borderRadius: 6,
      padding: 12,
      marginBottom: 14
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      borderBottom: '1px solid #e2e8f0',
      paddingBottom: 6,
      marginBottom: 8,
      fontSize: 12
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, rep.reportCode), " \u2014 ", rep.technicianName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", null, "Date: ", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, rep.reportDate ? dayjs__WEBPACK_IMPORTED_MODULE_3___default()(rep.reportDate).format('DD/MM/YYYY') : '-'), " | Branch: ", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, rep.branch || rep.branchId || 'HQ'))), (rep.entries || []).map((entry, eIdx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    key: eIdx,
    className: "tdr-print-entry",
    style: {
      padding: '6px 0',
      borderBottom: eIdx < (rep.entries || []).length - 1 ? '1px dashed #cbd5e1' : 'none',
      fontSize: 11.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      fontWeight: 700,
      marginBottom: 4
    }
  }, "Job #", eIdx + 1, ": ", entry.linkedRecordNumber ? "Linked: ".concat(entry.linkedRecordNumber) : 'Other', entry.customerName ? " \u2014 ".concat(entry.customerName) : '', " [", entry.progressStatus || 'In Progress', "]"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      whiteSpace: 'pre-wrap',
      marginBottom: 4
    }
  }, entry.workDone), entry.materialsNote && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      fontSize: 10.5,
      color: '#475569',
      marginBottom: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Materials Note:"), " ", entry.materialsNote), Array.isArray(entry.photos) && entry.photos.length > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap',
      marginTop: 6
    }
  }, entry.photos.map((url, pIdx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("img", {
    key: pIdx,
    src: (0,_utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_50__/* .resolveInspectionPhotoUrl */ .sF)(url),
    alt: "Report ".concat(rep.reportCode, " Photo ").concat(pIdx + 1),
    style: {
      width: 120,
      height: 95,
      objectFit: 'cover',
      borderRadius: 4,
      border: '1px solid #cbd5e1'
    }
  }))))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_PrintFooter__WEBPACK_IMPORTED_MODULE_57__/* ["default"] */ .A, null))));
  if (isMobile) {
    return mainContent;
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .Ay, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(AppBar, {
    position: "absolute",
    open: openDrawer,
    sx: {
      backgroundColor: '#30368a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, {
    sx: {
      pr: '24px'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    edge: "start",
    color: "inherit",
    onClick: () => setOpenDrawer(!openDrawer),
    sx: _objectSpread({
      marginRight: '36px'
    }, openDrawer && {
      display: 'none'
    })
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .A, null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    component: "h1",
    variant: "h6",
    color: "inherit",
    noWrap: true,
    sx: {
      flexGrow: 1
    }
  }, "TECH REPORTS \u2014 Technician Daily Report"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_53__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_MessageAdminView__WEBPACK_IMPORTED_MODULE_54__/* ["default"] */ .A, {
    name: user === null || user === void 0 || (_user$data1 = user.data) === null || _user$data1 === void 0 ? void 0 : _user$data1.userName,
    role: user === null || user === void 0 || (_user$data10 = user.data) === null || _user$data10 === void 0 ? void 0 : _user$data10.role
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    sx: {
      marginLeft: '10px',
      marginRight: '10px'
    }
  }, user === null || user === void 0 || (_user$data11 = user.data) === null || _user$data11 === void 0 ? void 0 : _user$data11.userName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    color: "inherit",
    onClick: handleLogout
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_55__/* ["default"] */ .A, {
    style: {
      color: 'white'
    }
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(Drawer, {
    variant: "permanent",
    open: openDrawer
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      px: [1]
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    onClick: () => setOpenDrawer(!openDrawer)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_ChevronLeft__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .A, null))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_31__/* ["default"] */ .A, {
    sx: {
      height: '700px'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_SidebarDashE2__WEBPACK_IMPORTED_MODULE_52__/* ["default"] */ .A, null))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    component: "main",
    sx: {
      backgroundColor: '#f4f6f8',
      flexGrow: 1,
      minHeight: '100vh',
      overflow: 'auto'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, null), mainContent));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (TechnicianDailyReportView);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 34687
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var _SidebarDash__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(13045);



/**
 * Rule 221: Unified Sidebar Menu — all 7 collapsible module groups now live in
 * SidebarDash.js so every page renders the exact same organized sidebar without
 * the legacy Main / More split.
 */
function SidebarDashE2(props) {
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_SidebarDash__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A, props);
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (SidebarDashE2);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "A", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 61667
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   QZ: () => (/* binding */ compressImageFile),
/* harmony export */   cD: () => (/* binding */ compressDataUrlIfLarge),
/* harmony export */   sF: () => (/* binding */ resolveInspectionPhotoUrl)
/* harmony export */ });
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(71510);
/* harmony import */ var _imageSrcUtils__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(58240);
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
;

var DEFAULT_MAX_DIMENSION = 1400;
var DEFAULT_QUALITY = 0.78;
var DEFAULT_RECOMPRESS_THRESHOLD = 350000; // ~260KB binary (~350KB base64 string)

/**
 * Load an image from a Data URL or Object URL into an HTMLImageElement.
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    var img = new Image();
    img.onload = () => resolve(img);
    img.onerror = err => reject(err || new Error('Failed to decode image'));
    img.src = src;
  });
}

/**
 * Resize an HTMLImageElement onto an HTML5 Canvas (max width/height = maxDimension,
 * preserving aspect ratio, never upscaling) and export as JPEG Data URL.
 */
function renderCompressedJpeg(img) {
  var maxDimension = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : DEFAULT_MAX_DIMENSION;
  var quality = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : DEFAULT_QUALITY;
  var naturalWidth = img.naturalWidth || img.width || 1;
  var naturalHeight = img.naturalHeight || img.height || 1;
  var targetWidth = naturalWidth;
  var targetHeight = naturalHeight;
  if (naturalWidth > maxDimension || naturalHeight > maxDimension) {
    if (naturalWidth >= naturalHeight) {
      targetWidth = maxDimension;
      targetHeight = Math.max(1, Math.round(naturalHeight * maxDimension / naturalWidth));
    } else {
      targetHeight = maxDimension;
      targetWidth = Math.max(1, Math.round(naturalWidth * maxDimension / naturalHeight));
    }
  }
  var canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  var ctx = canvas.getContext('2d');
  // Fill white background so transparent PNGs/WebPs do not turn black in JPEG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Read a File/Blob and compress it to JPEG (max 1400px, quality 0.78).
 * Keeps each photo around ~120KB-220KB instead of multi-MB raw camera files.
 */
function compressImageFile(_x) {
  return _compressImageFile.apply(this, arguments);
}

/**
 * If an existing photo URL is an oversized raw Base64 data:image/... string
 * (e.g. from a legacy report), re-compress it via Canvas before submitting.
 * Leaves relative /uploads/... URLs and http(s):// URLs untouched.
 */
function _compressImageFile() {
  _compressImageFile = _asyncToGenerator(function* (file) {
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    var maxDimension = options.maxDimension || DEFAULT_MAX_DIMENSION;
    var quality = options.quality || DEFAULT_QUALITY;
    var objectUrl = URL.createObjectURL(file);
    try {
      var img = yield loadImage(objectUrl);
      return renderCompressedJpeg(img, maxDimension, quality);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  });
  return _compressImageFile.apply(this, arguments);
}
function compressDataUrlIfLarge(_x2) {
  return _compressDataUrlIfLarge.apply(this, arguments);
}

/**
 * Resolve any Inspection Report photo URL for <img> rendering across
 * Web (portal.globalgate.sarl), Electron (file://), and Capacitor Android.
 * Supports:
 *   - Relative server URLs: /uploads/inspection-reports/<file>.jpg -> https://api.globalgate.sarl/uploads/inspection-reports/<file>.jpg
 *   - Existing Base64 Data URLs: data:image/... -> returned as-is
 *   - Absolute http(s):// or blob: URLs -> returned as-is
 */
function _compressDataUrlIfLarge() {
  _compressDataUrlIfLarge = _asyncToGenerator(function* (url) {
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    if (typeof url !== 'string' || !url.startsWith('data:image/')) {
      return url;
    }
    var maxLength = options.maxLength || DEFAULT_RECOMPRESS_THRESHOLD;
    if (url.length <= maxLength) {
      return url;
    }
    try {
      var img = yield loadImage(url);
      var compressed = renderCompressedJpeg(img, options.maxDimension || DEFAULT_MAX_DIMENSION, options.quality || DEFAULT_QUALITY);
      return compressed.length < url.length ? compressed : url;
    } catch (err) {
      console.warn('[InspectionPhoto] Re-compression fallback to original data URL:', (err === null || err === void 0 ? void 0 : err.message) || err);
      return url;
    }
  });
  return _compressDataUrlIfLarge.apply(this, arguments);
}
function resolveInspectionPhotoUrl(url) {
  if (!url || typeof url !== 'string') return '';
  var trimmed = url.trim();
  if (!trimmed) return '';
  var maybeDataUrl = (0,_imageSrcUtils__WEBPACK_IMPORTED_MODULE_1__/* .normalizeImageSrc */ .Xv)(trimmed);
  if (maybeDataUrl.startsWith('data:') || maybeDataUrl.startsWith('blob:') || /^https?:\/\//i.test(maybeDataUrl)) {
    return maybeDataUrl;
  }
  var base = String(_apiConfig__WEBPACK_IMPORTED_MODULE_0__/* .API_BASE_URL */ .J || '').replace(/\/+$/, '');
  var normalizedPath = trimmed.startsWith('/') ? trimmed : "/".concat(trimmed);
  var resolved = "".concat(base).concat(normalizedPath);
  if (normalizedPath.startsWith('/uploads/inspection-reports/') && !resolved.includes('token=')) {
    try {
      var token = localStorage.getItem('token');
      if (!token) {
        var rawUser = localStorage.getItem('user');
        if (rawUser) {
          var _parsed$data;
          var parsed = JSON.parse(rawUser);
          token = (parsed === null || parsed === void 0 ? void 0 : parsed.token) || (parsed === null || parsed === void 0 || (_parsed$data = parsed.data) === null || _parsed$data === void 0 ? void 0 : _parsed$data.token) || '';
        }
      }
      if (token && token !== 'null' && token !== 'undefined') {
        var sep = resolved.includes('?') ? '&' : '?';
        resolved = "".concat(resolved).concat(sep, "token=").concat(encodeURIComponent(token));
      }
    } catch (_) {
      // Ignore storage read errors in non-browser contexts
    }
  }
  return resolved;
}

/***/ }

}]);