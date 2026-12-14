(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[8117],{

/***/ 18117
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  "default": () => (/* binding */ AdminView1_ReportPos)
});

// EXTERNAL MODULE: ./node_modules/react/index.js
var react = __webpack_require__(96540);
// EXTERNAL MODULE: ./src/js/AdminView1/view.css
var view = __webpack_require__(68525);
// EXTERNAL MODULE: ./src/js/AdminView1/PageView/Chartview.css
var Chartview = __webpack_require__(55746);
// EXTERNAL MODULE: ./src/js/component/SideShop.js + 1 modules
var SideShop = __webpack_require__(70632);
// EXTERNAL MODULE: ./node_modules/react-router/dist/index.js
var dist = __webpack_require__(47767);
// EXTERNAL MODULE: ./node_modules/@mui/material/styles/styled.js
var styled = __webpack_require__(11848);
// EXTERNAL MODULE: ./node_modules/@mui/material/Box/Box.js + 2 modules
var Box = __webpack_require__(69067);
// EXTERNAL MODULE: ./node_modules/@mui/material/IconButton/IconButton.js + 1 modules
var IconButton = __webpack_require__(11641);
// EXTERNAL MODULE: ./node_modules/@mui/material/Typography/Typography.js + 1 modules
var Typography = __webpack_require__(14073);
// EXTERNAL MODULE: ./node_modules/@mui/material/Tab/Tab.js + 1 modules
var Tab = __webpack_require__(10423);
// EXTERNAL MODULE: ./node_modules/@mui/material/Table/Table.js + 1 modules
var Table = __webpack_require__(64137);
// EXTERNAL MODULE: ./node_modules/@mui/material/TableHead/TableHead.js + 1 modules
var TableHead = __webpack_require__(96627);
// EXTERNAL MODULE: ./node_modules/@mui/material/TableRow/TableRow.js + 1 modules
var TableRow = __webpack_require__(86798);
// EXTERNAL MODULE: ./node_modules/@mui/material/TableCell/TableCell.js
var TableCell = __webpack_require__(70691);
// EXTERNAL MODULE: ./node_modules/@mui/material/TableBody/TableBody.js + 1 modules
var TableBody = __webpack_require__(43884);
// EXTERNAL MODULE: ./node_modules/@mui/material/Card/Card.js + 1 modules
var Card = __webpack_require__(14977);
// EXTERNAL MODULE: ./node_modules/@mui/material/CardContent/CardContent.js + 1 modules
var CardContent = __webpack_require__(37636);
// EXTERNAL MODULE: ./node_modules/@mui/material/Tooltip/Tooltip.js
var Tooltip = __webpack_require__(56655);
// EXTERNAL MODULE: ./node_modules/@mui/material/Tooltip/tooltipClasses.js
var tooltipClasses = __webpack_require__(58331);
// EXTERNAL MODULE: ./node_modules/@mui/material/AppBar/AppBar.js + 1 modules
var AppBar = __webpack_require__(89828);
// EXTERNAL MODULE: ./node_modules/@mui/material/Toolbar/Toolbar.js + 1 modules
var Toolbar = __webpack_require__(8532);
// EXTERNAL MODULE: ./node_modules/@mui/material/CssBaseline/CssBaseline.js
var CssBaseline = __webpack_require__(14519);
// EXTERNAL MODULE: ./node_modules/@mui/material/Drawer/Drawer.js + 1 modules
var Drawer = __webpack_require__(88248);
// EXTERNAL MODULE: ./node_modules/@mui/material/List/List.js + 1 modules
var List = __webpack_require__(49799);
// EXTERNAL MODULE: ./node_modules/@mui/lab/TabContext/TabContext.js
var TabContext = __webpack_require__(5733);
// EXTERNAL MODULE: ./node_modules/@mui/lab/TabList/TabList.js
var TabList = __webpack_require__(38339);
// EXTERNAL MODULE: ./node_modules/@mui/lab/TabPanel/TabPanel.js + 1 modules
var TabPanel = __webpack_require__(38354);
// EXTERNAL MODULE: ./node_modules/@mui/material/Divider/Divider.js
var Divider = __webpack_require__(71543);
// EXTERNAL MODULE: ./node_modules/@mui/material/Container/Container.js + 1 modules
var Container = __webpack_require__(97834);
// EXTERNAL MODULE: ./node_modules/@mui/icons-material/Menu.js
var Menu = __webpack_require__(62274);
// EXTERNAL MODULE: ./node_modules/@mui/icons-material/ChevronLeft.js
var ChevronLeft = __webpack_require__(8451);
// EXTERNAL MODULE: ./node_modules/axios/lib/axios.js + 54 modules
var axios = __webpack_require__(86701);
// EXTERNAL MODULE: ./src/js/utils/apiCache.js
var apiCache = __webpack_require__(46986);
// EXTERNAL MODULE: ./src/js/apiConfig.js
var apiConfig = __webpack_require__(71510);
// EXTERNAL MODULE: ./src/js/utils/posTerminalAccess.js
var posTerminalAccess = __webpack_require__(67638);
// EXTERNAL MODULE: ./node_modules/@mui/material/utils/createSvgIcon.js
var createSvgIcon = __webpack_require__(20561);
// EXTERNAL MODULE: ./node_modules/react/jsx-runtime.js
var jsx_runtime = __webpack_require__(74848);
;// ./node_modules/@mui/icons-material/esm/Square.js
"use client";



/* harmony default export */ const Square = ((0,createSvgIcon/* default */.A)( /*#__PURE__*/(0,jsx_runtime.jsx)("path", {
  d: "M3 3h18v18H3z"
}), 'Square'));
// EXTERNAL MODULE: ./node_modules/@mui/icons-material/esm/Close.js
var Close = __webpack_require__(17809);
// EXTERNAL MODULE: ./node_modules/dayjs/dayjs.min.js
var dayjs_min = __webpack_require__(74353);
var dayjs_min_default = /*#__PURE__*/__webpack_require__.n(dayjs_min);
// EXTERNAL MODULE: ./src/js/component/Loader.js + 1 modules
var Loader = __webpack_require__(65821);
// EXTERNAL MODULE: ./node_modules/react-redux/es/index.js + 14 modules
var es = __webpack_require__(13561);
// EXTERNAL MODULE: ./src/js/features/auth/authSlice.js
var authSlice = __webpack_require__(32005);
// EXTERNAL MODULE: ./src/js/component/NetworkLogoutIcon.js
var NetworkLogoutIcon = __webpack_require__(40301);
// EXTERNAL MODULE: ./src/js/img/no-data.png
var no_data = __webpack_require__(20453);
// EXTERNAL MODULE: ./src/js/AdminView1/MessageAdminView.js + 2 modules
var MessageAdminView = __webpack_require__(83818);
// EXTERNAL MODULE: ./node_modules/@mui/x-charts/LineChart/LineChart.js + 22 modules
var LineChart = __webpack_require__(75937);
// EXTERNAL MODULE: ./src/js/AdminView1/NotificationVIewInfo.js
var NotificationVIewInfo = __webpack_require__(95236);
// EXTERNAL MODULE: ./node_modules/react-to-print/lib/index.js
var lib = __webpack_require__(57240);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/LocalizationProvider/LocalizationProvider.js
var LocalizationProvider = __webpack_require__(75737);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/DatePicker/DatePicker.js + 61 modules
var DatePicker = __webpack_require__(48484);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/internals/demo/DemoContainer.js
var DemoContainer = __webpack_require__(61087);
// EXTERNAL MODULE: ./node_modules/@mui/x-date-pickers/AdapterDayjs/AdapterDayjs.js
var AdapterDayjs = __webpack_require__(601);
// EXTERNAL MODULE: ./src/js/AdminView1/PageView/DashboardInfo/PosReportInvoice.js
var PosReportInvoice = __webpack_require__(21461);
;// ./src/js/AdminView1/ReportPos.js
var _excluded = ["className"],
  _excluded2 = ["className"],
  _excluded3 = ["className"];
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
;













































var DeleteTooltip = (0,styled/* default */.Ay)(_ref => {
  var className = _ref.className,
    props = _objectWithoutProperties(_ref, _excluded);
  return /*#__PURE__*/react.createElement(Tooltip/* default */.A, _extends({}, props, {
    classes: {
      popper: className
    }
  }));
})(_ref2 => {
  var theme = _ref2.theme;
  return {
    ["& .".concat(tooltipClasses/* default */.A.tooltip)]: {
      backgroundColor: 'red',
      color: 'white',
      boxShadow: theme.shadows[1],
      fontSize: 11
    }
  };
});
var EditTooltip = (0,styled/* default */.Ay)(_ref3 => {
  var className = _ref3.className,
    props = _objectWithoutProperties(_ref3, _excluded2);
  return /*#__PURE__*/react.createElement(Tooltip/* default */.A, _extends({}, props, {
    classes: {
      popper: className
    }
  }));
})(_ref4 => {
  var theme = _ref4.theme;
  return {
    ["& .".concat(tooltipClasses/* default */.A.tooltip)]: {
      backgroundColor: 'gray',
      color: 'white',
      boxShadow: theme.shadows[1],
      fontSize: 11
    }
  };
});
var ViewTooltip = (0,styled/* default */.Ay)(_ref5 => {
  var className = _ref5.className,
    props = _objectWithoutProperties(_ref5, _excluded3);
  return /*#__PURE__*/react.createElement(Tooltip/* default */.A, _extends({}, props, {
    classes: {
      popper: className
    }
  }));
})(_ref6 => {
  var theme = _ref6.theme;
  return {
    ["& .".concat(tooltipClasses/* default */.A.tooltip)]: {
      backgroundColor: '#202a5a',
      color: 'white',
      boxShadow: theme.shadows[1],
      fontSize: 11
    }
  };
});
var style = (/* unused pure expression or super */ null && ({
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  pt: 2,
  px: 4,
  pb: 3
}));
var drawerWidth = 240;
var ReportPos_AppBar = (0,styled/* default */.Ay)(AppBar/* default */.A, {
  shouldForwardProp: prop => prop !== 'open'
})(_ref7 => {
  var theme = _ref7.theme,
    open = _ref7.open;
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
var ReportPos_Drawer = (0,styled/* default */.Ay)(Drawer/* default */.Ay, {
  shouldForwardProp: prop => prop !== 'open'
})(_ref8 => {
  var theme = _ref8.theme,
    open = _ref8.open;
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
function ReportPos() {
  var _user$data3, _user$data4, _user$data5, _ref16;
  var navigate = (0,dist/* useNavigate */.Zp)();
  var dispatch = (0,es/* useDispatch */.wA)();
  var user = (0,es/* useSelector */.d4)(authSlice/* selectCurrentUser */.xu);
  (0,react.useEffect)(() => {
    var storesUserId = localStorage.getItem('user');
    var fetchUser = /*#__PURE__*/function () {
      var _ref9 = _asyncToGenerator(function* () {
        if (storesUserId) {
          try {
            var res = yield axios/* default */.A.get("".concat(apiConfig/* ENDPOINT_URL */.m, "/get-employeeuser/").concat(storesUserId));
            var Name = res.data.data.employeeName;
            var Role = res.data.data.role;
            dispatch((0,authSlice/* setUser */.gV)({
              userName: Name,
              role: Role,
              id: res.data.data._id
            }));
          } catch (error) {
            console.error('Error fetching data:', error);
          }
        } else {
          navigate('/');
        }
      });
      return function fetchUser() {
        return _ref9.apply(this, arguments);
      };
    }();
    fetchUser();
  }, [dispatch]);
  var handleLogout = () => {
    localStorage.removeItem('user');
    dispatch((0,authSlice/* logOut */.je)());
    navigate('/');
  };
  var _useState = (0,react.useState)([]),
    _useState2 = _slicedToArray(_useState, 2),
    grantAccess = _useState2[0],
    setGrantAccess = _useState2[1];
  (0,react.useEffect)(() => {
    var fetchNumber = /*#__PURE__*/function () {
      var _ref0 = _asyncToGenerator(function* () {
        try {
          var _res$data;
          var res = yield (0,apiCache/* cachedGet */.Fe)("".concat(apiConfig/* ENDPOINT_URL */.m, "/grantAccess"));
          (_res$data = res.data) === null || _res$data === void 0 || (_res$data = _res$data.data) === null || _res$data === void 0 || _res$data.filter(row => row.userID === user.data.id).map(row => setGrantAccess(row.modules));
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      });
      return function fetchNumber() {
        return _ref0.apply(this, arguments);
      };
    }();
    fetchNumber();
  }, [user]);
  var _React$useState = react.useState(true),
    _React$useState2 = _slicedToArray(_React$useState, 2),
    sideBar = _React$useState2[0],
    setSideBar = _React$useState2[1];
  var toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  var _React$useState3 = react.useState('1'),
    _React$useState4 = _slicedToArray(_React$useState3, 2),
    value3 = _React$useState4[0],
    setValue3 = _React$useState4[1];
  (0,react.useEffect)(() => {
    var result = localStorage.getItem('SelectPOSReport');
    if (result) {
      setValue3(result);
    }
  }, []);
  var handleChange3 = (event, newValue) => {
    var changeValue = newValue;
    setValue3(changeValue);
    localStorage.setItem('SelectPOSReport', changeValue);
  };
  var _useState3 = (0,react.useState)(true),
    _useState4 = _slicedToArray(_useState3, 2),
    loadingData = _useState4[0],
    setLoadingData = _useState4[1];
  var _useState5 = (0,react.useState)([]),
    _useState6 = _slicedToArray(_useState5, 2),
    invoice = _useState6[0],
    setInvoice = _useState6[1];
  var _useState7 = (0,react.useState)([]),
    _useState8 = _slicedToArray(_useState7, 2),
    itemCatalog = _useState8[0],
    setItemCatalog = _useState8[1];
  var _useState9 = (0,react.useState)([]),
    _useState0 = _slicedToArray(_useState9, 2),
    cash = _useState0[0],
    setCash = _useState0[1];
  var _useState1 = (0,react.useState)([]),
    _useState10 = _slicedToArray(_useState1, 2),
    posFiltered = _useState10[0],
    setPosFiltered = _useState10[1];
  var _useState11 = (0,react.useState)([]),
    _useState12 = _slicedToArray(_useState11, 2),
    cashFiltered = _useState12[0],
    setCashFiltered = _useState12[1];
  var _useState13 = (0,react.useState)([]),
    _useState14 = _slicedToArray(_useState13, 2),
    posTerminals = _useState14[0],
    setPosTerminals = _useState14[1];
  var _useState15 = (0,react.useState)('ALL'),
    _useState16 = _slicedToArray(_useState15, 2),
    selectedTerminal = _useState16[0],
    setSelectedTerminal = _useState16[1];
  var _useState17 = (0,react.useState)(true),
    _useState18 = _slicedToArray(_useState17, 2),
    canViewAllTerminals = _useState18[0],
    setCanViewAllTerminals = _useState18[1];
  var _useState19 = (0,react.useState)(() => {
      var date = new Date();
      return date;
    }),
    _useState20 = _slicedToArray(_useState19, 2),
    startDate = _useState20[0],
    setStartDate = _useState20[1];
  var _useState21 = (0,react.useState)(() => {
      var date1 = new Date();
      return date1;
    }),
    _useState22 = _slicedToArray(_useState21, 2),
    date = _useState22[0],
    setDate = _useState22[1];
  (0,react.useEffect)(() => {
    var fetchData = /*#__PURE__*/function () {
      var _ref1 = _asyncToGenerator(function* () {
        try {
          var _itemRes$data, _termRes$data, _gaRes$data, _res$data2, _cashResponse$data;
          var _yield$Promise$all = yield Promise.all([axios/* default */.A.get("".concat(apiConfig/* ENDPOINT_URL */.m, "/pos?summary=true")), axios/* default */.A.get("".concat(apiConfig/* ENDPOINT_URL */.m, "/cash")), axios/* default */.A.get("".concat(apiConfig/* ENDPOINT_URL */.m, "/pos-terminals?activeOnly=true")).catch(() => ({
              data: {
                data: []
              }
            })), (0,apiCache/* cachedGet */.Fe)("".concat(apiConfig/* ENDPOINT_URL */.m, "/grantAccess")).catch(() => ({
              data: {
                data: []
              }
            })), (0,apiCache/* cachedGet */.Fe)("".concat(apiConfig/* ENDPOINT_URL */.m, "/item?summary=true"), {
              ttlMs: 120000
            }).catch(() => ({
              data: {
                data: []
              }
            }))]),
            _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 5),
            res = _yield$Promise$all2[0],
            cashResponse = _yield$Promise$all2[1],
            termRes = _yield$Promise$all2[2],
            gaRes = _yield$Promise$all2[3],
            itemRes = _yield$Promise$all2[4];
          setItemCatalog(Array.isArray(itemRes === null || itemRes === void 0 || (_itemRes$data = itemRes.data) === null || _itemRes$data === void 0 ? void 0 : _itemRes$data.data) ? itemRes.data.data : []);
          var termsList = Array.isArray(termRes === null || termRes === void 0 || (_termRes$data = termRes.data) === null || _termRes$data === void 0 ? void 0 : _termRes$data.data) ? termRes.data.data : [];
          var gaList = Array.isArray(gaRes === null || gaRes === void 0 || (_gaRes$data = gaRes.data) === null || _gaRes$data === void 0 ? void 0 : _gaRes$data.data) ? gaRes.data.data : [];
          var gaDoc = gaList.find(row => {
            var _user$data, _user$data2;
            return (user === null || user === void 0 || (_user$data = user.data) === null || _user$data === void 0 ? void 0 : _user$data.id) && String(row.userID) === String(user.data.id) || (user === null || user === void 0 || (_user$data2 = user.data) === null || _user$data2 === void 0 ? void 0 : _user$data2.userName) && String(row.employeeName || '').trim().toUpperCase() === String(user.data.userName).trim().toUpperCase();
          }) || null;
          var access = (0,posTerminalAccess/* resolvePosTerminalAccess */.R)({
            user,
            grantAccessDoc: gaDoc,
            terminals: termsList
          });
          setCanViewAllTerminals(access.canViewAllTerminals);
          setPosTerminals(access.visibleTerminals);
          if (access.isLocked) {
            setSelectedTerminal(access.assignedTerminal ? String(access.assignedTerminal.name || 'POS ONE').toUpperCase() : '__UNASSIGNED__');
          }
          var formatDate = (((_res$data2 = res.data) === null || _res$data2 === void 0 ? void 0 : _res$data2.data) || []).filter(item => !['void', 'voided', 'decline'].includes(String((item === null || item === void 0 ? void 0 : item.status) || '').trim().toLowerCase())).map(item => {
            var safeRate = Number(item === null || item === void 0 ? void 0 : item.rate) > 0 ? Number(item.rate) : 2800;
            var netCostFC = (Array.isArray(item.items) ? item.items : []).reduce((sum, ITem) => {
              var effQty = Math.max(0, (parseFloat(ITem === null || ITem === void 0 ? void 0 : ITem.itemQty) || 0) - (parseFloat(ITem === null || ITem === void 0 ? void 0 : ITem.refundedQty) || 0));
              return sum + effQty * (parseFloat(ITem === null || ITem === void 0 ? void 0 : ITem.itemCost) || 0);
            }, 0);
            return _objectSpread(_objectSpread({}, item), {}, {
              id: item._id,
              posTerminalName: String(item.posTerminalName || 'POS ONE').trim().toUpperCase(),
              dateField: dayjs_min_default()(item.invoiceDate).format('DD/MM/YYYY'),
              time: dayjs_min_default()(item.time).format('HH:mm'),
              amountTotalFc: (parseFloat(item === null || item === void 0 ? void 0 : item.totalFC) || 0) - (parseFloat(item === null || item === void 0 ? void 0 : item.creditFC) || 0),
              amountTotalUsd: (parseFloat(item === null || item === void 0 ? void 0 : item.totalUSD) || 0) - (parseFloat(item === null || item === void 0 ? void 0 : item.creditUsd) || 0),
              refundFC: parseFloat(item === null || item === void 0 ? void 0 : item.refundedCashFC) || 0,
              refundUSD: parseFloat(item === null || item === void 0 ? void 0 : item.refundedCashUSD) || 0,
              infoSell: Math.round(((parseFloat((item === null || item === void 0 ? void 0 : item.totalInvoice) || (item === null || item === void 0 ? void 0 : item.TotalAmountPaid)) || 0) - (parseFloat(item === null || item === void 0 ? void 0 : item.tax) || 0)) / safeRate * 100) / 100,
              infoSellFC: parseFloat((item === null || item === void 0 ? void 0 : item.totalInvoice) || (item === null || item === void 0 ? void 0 : item.TotalAmountPaid)) || 0,
              TaxUSd: Math.round((parseFloat(item === null || item === void 0 ? void 0 : item.tax) || 0) / safeRate * 100) / 100,
              infoCostFC: netCostFC,
              infoCost: Math.round(netCostFC / safeRate * 100) / 100
            });
          });
          setInvoice(formatDate.reverse());
          setCash(((_cashResponse$data = cashResponse.data) === null || _cashResponse$data === void 0 ? void 0 : _cashResponse$data.data) || []);
          setLoadingData(false);
        } catch (error) {
          console.error('Error fetching data:', error);
          setLoadingData(false);
        }
      });
      return function fetchData() {
        return _ref1.apply(this, arguments);
      };
    }();
    fetchData();
  }, [user === null || user === void 0 || (_user$data3 = user.data) === null || _user$data3 === void 0 ? void 0 : _user$data3.id, user === null || user === void 0 || (_user$data4 = user.data) === null || _user$data4 === void 0 ? void 0 : _user$data4.userName, user === null || user === void 0 || (_user$data5 = user.data) === null || _user$data5 === void 0 ? void 0 : _user$data5.role]);
  //POS
  var matchesPosFloatRow = rows => {
    if (!rows) return false;
    var isPosBucket = rows.accountType === 'POS' || Boolean(rows.posTerminalId) || Boolean(rows.posTerminalName) || String(rows.note || '').trim().toLowerCase() === 'pos';
    if (!isPosBucket) return false;
    if (selectedTerminal === 'ALL') return true;
    var rowTerm = String(rows.posTerminalName || 'POS ONE').trim().toUpperCase();
    return rowTerm === selectedTerminal;
  };

  // Cash Filter (Rule 161: ISO YYYY-MM-DD matching)
  (0,react.useEffect)(() => {
    var targetIso = dayjs_min_default()(startDate).format('YYYY-MM-DD');
    var totalExpenses = cash.filter(row => dayjs_min_default()(row.cashDate).format('YYYY-MM-DD') === targetIso);
    setCashFiltered(totalExpenses);
  }, [startDate, cash]);

  // POS Filter (Rule 161: Multi-POS Terminal filter + dated refunds[] on refund day)
  (0,react.useEffect)(() => {
    var targetIso = dayjs_min_default()(startDate).format('YYYY-MM-DD');
    var list = [];
    (invoice || []).forEach(row => {
      var rowTerm = String(row.posTerminalName || 'POS ONE').trim().toUpperCase();
      if (selectedTerminal !== 'ALL' && rowTerm !== selectedTerminal) return;
      var isSaleDay = dayjs_min_default()(row.invoiceDate).format('YYYY-MM-DD') === targetIso;
      var dayRefundFC = 0;
      var dayRefundUSD = 0;
      var hasRefundToday = false;
      if (Array.isArray(row.refunds) && row.refunds.length > 0) {
        row.refunds.forEach(rf => {
          if (dayjs_min_default()(rf === null || rf === void 0 ? void 0 : rf.date).format('YYYY-MM-DD') === targetIso) {
            hasRefundToday = true;
            dayRefundFC += parseFloat(rf === null || rf === void 0 ? void 0 : rf.cashFC) || 0;
            dayRefundUSD += parseFloat(rf === null || rf === void 0 ? void 0 : rf.cashUSD) || 0;
          }
        });
      } else if (isSaleDay) {
        dayRefundFC = parseFloat(row.refundFC) || 0;
        dayRefundUSD = parseFloat(row.refundUSD) || 0;
      }
      if (isSaleDay || hasRefundToday) {
        list.push(_objectSpread(_objectSpread({}, row), {}, {
          amountTotalFc: isSaleDay ? parseFloat(row.amountTotalFc) || 0 : 0,
          amountTotalUsd: isSaleDay ? parseFloat(row.amountTotalUsd) || 0 : 0,
          refundFC: dayRefundFC,
          refundUSD: dayRefundUSD
        }));
      }
    });
    setPosFiltered(list);
  }, [startDate, invoice, selectedTerminal]);
  var totalGrossPosFC = posFiltered.length > 0 ? posFiltered.reduce((acc, row) => acc + (parseFloat(row.amountTotalFc) || 0), 0) : 0;
  var totalGrossPosUSD = posFiltered.length > 0 ? posFiltered.reduce((acc, row) => acc + (parseFloat(row.amountTotalUsd) || 0), 0) : 0;
  var totalRefundPosFC = posFiltered.length > 0 ? posFiltered.reduce((acc, row) => acc + (parseFloat(row.refundFC) || 0), 0) : 0;
  var totalRefundPosUSD = posFiltered.length > 0 ? posFiltered.reduce((acc, row) => acc + (parseFloat(row.refundUSD) || 0), 0) : 0;
  var totalCreditSalesFC = posFiltered.length > 0 ? posFiltered.reduce((acc, row) => acc + Math.max(0, parseFloat(row.balanceDue) || 0), 0) : 0;
  var totalPosFC = totalGrossPosFC - totalRefundPosFC;
  var totalPosUSD = totalGrossPosUSD - totalRefundPosUSD;
  var totalCashFC = cashFiltered.length > 0 ? cashFiltered.reduce((acc, row) => acc + (Array.isArray(row.amount) ? row.amount : []).filter(matchesPosFloatRow).reduce((sum, item) => sum + (parseFloat(item === null || item === void 0 ? void 0 : item.amountFC) || 0), 0), 0) : 0;
  var totalCashUSD = cashFiltered.length > 0 ? cashFiltered.reduce((acc, row) => acc + (Array.isArray(row.amount) ? row.amount : []).filter(matchesPosFloatRow).reduce((sum, item) => {
    var fc = parseFloat(item === null || item === void 0 ? void 0 : item.amountFC) || 0;
    var hasUsd = (item === null || item === void 0 ? void 0 : item.amountUsd) !== undefined && (item === null || item === void 0 ? void 0 : item.amountUsd) !== null && (item === null || item === void 0 ? void 0 : item.amountUsd) !== '';
    var usd = hasUsd ? parseFloat(item.amountUsd) || 0 : fc === 0 ? parseFloat(item === null || item === void 0 ? void 0 : item.total) || 0 : 0;
    return sum + usd;
  }, 0), 0) : 0;
  var returnFC = Number(totalCashFC) + Number(totalPosFC);
  var returnUSD = Number(totalCashUSD) + Number(totalPosUSD);
  var terminalScopedInvoices = invoice ? invoice.filter(item => {
    if (selectedTerminal === 'ALL') return true;
    if (selectedTerminal === '__UNASSIGNED__') return false;
    return String(item.posTerminalName || 'POS ONE').trim().toUpperCase() === selectedTerminal;
  }) : [];
  var invoiceFilteredByYear = terminalScopedInvoices.filter(item => dayjs_min_default()(item.invoiceDate).format('YYYY') === dayjs_min_default()(date).format('YYYY'));
  var TotalMonthPayment = invoiceFilteredByYear.reduce((acc, item) => {
    var month = dayjs_min_default()(item.invoiceDate).format('MMMM');
    var year = dayjs_min_default()(item.invoiceDate).format('YYYY');
    if (!acc[month]) {
      acc[month] = {
        year,
        month,
        amount: 0
      };
    }
    acc[month].amount += parseFloat(item.infoSell);
    return acc;
  }, {});
  var newMonthArrayPayment = Object.entries(TotalMonthPayment).map(_ref10 => {
    var _ref11 = _slicedToArray(_ref10, 2),
      month = _ref11[0],
      total = _ref11[1];
    return {
      month: total.month,
      total: parseFloat(total.amount.toFixed(2)),
      year: total.year
    };
  });
  var sortArrayByMonthPayment = newMonthArrayPayment.sort((a, b) => {
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months.indexOf(a.month) - months.indexOf(b.month);
  });
  var TotalMonthPayment1 = invoiceFilteredByYear.reduce((acc, item) => {
    var month = dayjs_min_default()(item.invoiceDate).format('MMMM');
    var year = dayjs_min_default()(item.invoiceDate).format('YYYY');
    if (!acc[month]) {
      acc[month] = {
        year,
        month,
        amount: 0
      };
    }
    acc[month].amount += parseFloat(item.infoCost);
    return acc;
  }, {});
  var newMonthArrayPayment1 = Object.entries(TotalMonthPayment1).map(_ref12 => {
    var _ref13 = _slicedToArray(_ref12, 2),
      month = _ref13[0],
      total = _ref13[1];
    return {
      month: total.month,
      total: parseFloat(total.amount.toFixed(2)),
      year: total.year
    };
  });
  var sortArrayByMonthPayment1 = newMonthArrayPayment1.sort((a, b) => {
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months.indexOf(a.month) - months.indexOf(b.month);
  });
  var TotalMonthDailyExpenses = invoiceFilteredByYear.reduce((acc, item) => {
    var month = dayjs_min_default()(item.invoiceDate).format('MMMM');
    var year = dayjs_min_default()(item.invoiceDate).format('YYYY');
    if (!acc[month]) {
      acc[month] = {
        year,
        month,
        total: 0
      };
    }
    acc[month].total += parseFloat(item.TaxUSd);
    return acc;
  }, {});
  var newMonthArrayDailyExpenses = Object.entries(TotalMonthDailyExpenses).map(_ref14 => {
    var _ref15 = _slicedToArray(_ref14, 2),
      month = _ref15[0],
      total = _ref15[1];
    return {
      month: total.month,
      total: parseFloat(total.total.toFixed(2)),
      year: total.year
    };
  });
  var sortArrayByMonthDailyExpenses = newMonthArrayDailyExpenses.sort((a, b) => {
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months.indexOf(a.month) - months.indexOf(b.month);
  });
  var monthsOfYear = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var normalizeSortArrayByMonthPayment = monthsOfYear.map(moth => {
    var related = sortArrayByMonthPayment.find(row => row.month === moth);
    return {
      month: moth,
      total: related ? related.total : 0
    };
  });
  var normalizeSortArrayByMonthTotalExpensesAll = monthsOfYear.map(moth => {
    var related = sortArrayByMonthDailyExpenses.find(row => row.month === moth);
    return {
      month: moth,
      total: related ? related.total : 0
    };
  });
  var totalRevenue = sortArrayByMonthPayment.reduce((sum, row) => sum + row.total, 0);
  var totalCost = sortArrayByMonthPayment1.reduce((sum, row) => sum + row.total, 0);
  var totalDailyExpenses = sortArrayByMonthDailyExpenses.reduce((sum, row) => sum + row.total, 0);
  var palette1 = ['blue', 'red'];
  var _useState23 = (0,react.useState)(''),
    _useState24 = _slicedToArray(_useState23, 2),
    monthAllRevenueExpenses = _useState24[0],
    setMonthAllRevenueExpenses = _useState24[1];
  var _useState25 = (0,react.useState)(1),
    _useState26 = _slicedToArray(_useState25, 2),
    showInfo = _useState26[0],
    setShowInfo = _useState26[1];
  var Month = "Month";
  var All = "Revenue";
  var handleClick = (e, monthI) => {
    setShowInfo(e);
    setMonthAllRevenueExpenses(monthI.axisValue);
  };
  return /*#__PURE__*/react.createElement("div", null, /*#__PURE__*/react.createElement(Box/* default */.A, {
    sx: {
      display: 'flex'
    }
  }, /*#__PURE__*/react.createElement(CssBaseline/* default */.Ay, null), /*#__PURE__*/react.createElement(ReportPos_AppBar, {
    position: "absolute",
    open: sideBar,
    sx: {
      backgroundColor: '#30368a'
    }
  }, /*#__PURE__*/react.createElement(Toolbar/* default */.A, {
    sx: {
      pr: '24px' // keep right padding when drawer closed
    }
  }, /*#__PURE__*/react.createElement(IconButton/* default */.A, {
    edge: "start",
    color: "inherit",
    "aria-label": "open drawer",
    onClick: toggleDrawer,
    sx: _objectSpread({
      marginRight: '36px'
    }, sideBar && {
      display: 'none'
    })
  }, /*#__PURE__*/react.createElement(Menu/* default */.A, null)), /*#__PURE__*/react.createElement(Typography/* default */.A, {
    component: "h1",
    variant: "h6",
    color: "inherit",
    noWrap: true,
    sx: {
      flexGrow: 1
    }
  }, "POS Report"), /*#__PURE__*/react.createElement(NotificationVIewInfo/* default */.A, null), /*#__PURE__*/react.createElement(MessageAdminView/* default */.A, {
    name: user.data.userName,
    role: user.data.role
  }), /*#__PURE__*/react.createElement(IconButton/* default */.A, {
    color: "inherit",
    onClick: handleLogout
  }, /*#__PURE__*/react.createElement(NetworkLogoutIcon/* default */.A, {
    style: {
      color: 'white'
    }
  })))), /*#__PURE__*/react.createElement(ReportPos_Drawer, {
    variant: "permanent",
    open: sideBar,
    onMouseEnter: () => setSideBar(true),
    onMouseLeave: () => setSideBar(false)
  }, /*#__PURE__*/react.createElement(Toolbar/* default */.A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      px: [1]
    }
  }, /*#__PURE__*/react.createElement(IconButton/* default */.A, {
    onClick: toggleDrawer
  }, /*#__PURE__*/react.createElement(ChevronLeft/* default */.A, null))), /*#__PURE__*/react.createElement(Divider/* default */.A, null), /*#__PURE__*/react.createElement(List/* default */.A, {
    sx: {
      height: '700px'
    }
  }, /*#__PURE__*/react.createElement(SideShop/* default */.A, null))), /*#__PURE__*/react.createElement(Box/* default */.A, {
    component: "main",
    sx: {
      backgroundColor: theme => theme.palette.mode === 'light' ? theme.palette.grey[100] : theme.palette.grey[900],
      flexGrow: 1,
      width: '100%',
      height: '100vh',
      overflow: 'auto'
    }
  }, /*#__PURE__*/react.createElement(Toolbar/* default */.A, null), /*#__PURE__*/react.createElement(Container/* default */.A, {
    maxWidth: "none",
    sx: {
      mt: 1
    }
  }, /*#__PURE__*/react.createElement(Box/* default */.A, null, loadingData ? /*#__PURE__*/react.createElement("div", null, /*#__PURE__*/react.createElement("div", {
    style: {
      position: 'relative',
      top: '120px'
    }
  }, /*#__PURE__*/react.createElement(Loader/* default */.A, null))) : /*#__PURE__*/react.createElement("div", null, showInfo !== 2 ? /*#__PURE__*/react.createElement(TabContext/* default */.Ay, {
    value: value3
  }, /*#__PURE__*/react.createElement(Box/* default */.A, null, /*#__PURE__*/react.createElement(TabList/* default */.A, {
    onChange: handleChange3,
    "aria-label": "lab API tabs example",
    sx: {
      '& .MuiTabs-indicator': {
        backgroundColor: 'white',
        height: '0px'
      }
    }
  }, /*#__PURE__*/react.createElement(Tab/* default */.A, {
    label: "Daily Report",
    value: "1",
    sx: {
      '&.Mui-selected': {
        color: 'white',
        backgroundColor: 'gray',
        borderRadius: '10px'
      },
      '&:hover': {
        color: 'gray',
        bgcolor: 'white',
        border: '1px solid gray',
        borderRadius: '10px'
      }
    }
  }), user.data.role === 'CEO' && /*#__PURE__*/react.createElement(Tab/* default */.A, {
    label: "Monthly",
    value: "2",
    sx: {
      '&.Mui-selected': {
        color: 'white',
        backgroundColor: 'gray',
        borderRadius: '10px'
      },
      '&:hover': {
        color: 'gray',
        bgcolor: 'white',
        border: '1px solid gray',
        borderRadius: '10px'
      }
    }
  }))), /*#__PURE__*/react.createElement(TabPanel/* default */.A, {
    value: "1"
  }, /*#__PURE__*/react.createElement("div", null, /*#__PURE__*/react.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%'
    }
  }, /*#__PURE__*/react.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/react.createElement(LocalizationProvider/* LocalizationProvider */.$, {
    dateAdapter: AdapterDayjs/* AdapterDayjs */.R
  }, /*#__PURE__*/react.createElement(DemoContainer/* DemoContainer */.j, {
    components: ['DatePicker', 'DatePicker']
  }, /*#__PURE__*/react.createElement(DatePicker/* DatePicker */.l, {
    required: true,
    name: "startDate",
    label: "From Date",
    value: dayjs_min_default()(startDate),
    onChange: date => setStartDate(date),
    format: "DD/MM/YYYY"
  }))), /*#__PURE__*/react.createElement("select", {
    value: selectedTerminal,
    disabled: !canViewAllTerminals,
    onChange: e => {
      if (canViewAllTerminals) setSelectedTerminal(e.target.value);
    },
    style: {
      height: '42px',
      padding: '0 12px',
      borderRadius: '6px',
      border: '1px solid #cbd5e1',
      fontWeight: 700,
      color: '#15803d',
      backgroundColor: '#f0fdf4'
    }
  }, canViewAllTerminals && /*#__PURE__*/react.createElement("option", {
    value: "ALL"
  }, "All POS Terminals"), (posTerminals.length > 0 ? posTerminals : canViewAllTerminals ? [{
    name: 'POS ONE',
    cashierName: ''
  }] : []).map(t => /*#__PURE__*/react.createElement("option", {
    key: t._id || t.name,
    value: String(t.name).toUpperCase()
  }, String(t.name).toUpperCase(), t.cashierName ? " (".concat(t.cashierName, ")") : '', !canViewAllTerminals ? ' [Locked]' : '')), !canViewAllTerminals && posTerminals.length === 0 && /*#__PURE__*/react.createElement("option", {
    value: "__UNASSIGNED__"
  }, "No POS Terminal Assigned"))), /*#__PURE__*/react.createElement("div", {
    style: {
      position: 'relative',
      float: 'left'
    }
  }, cashFiltered.map(row => /*#__PURE__*/react.createElement(Table/* default */.A, {
    key: row._id
  }, /*#__PURE__*/react.createElement(TableHead/* default */.A, null, /*#__PURE__*/react.createElement(TableRow/* default */.A, null, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      backgroundColor: 'black',
      color: 'white',
      textAlign: 'center'
    },
    colSpan: 7
  }, "Cash In"))), /*#__PURE__*/react.createElement(TableBody/* default */.A, null, (Array.isArray(row.amount) ? row.amount : []).filter(matchesPosFloatRow).map(rows => /*#__PURE__*/react.createElement(TableRow/* default */.A, {
    key: rows.idRow,
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around'
    }
  }, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    sx: {
      fontWeight: 700,
      color: '#15803d'
    }
  }, rows.posTerminalName || 'POS ONE', rows.note && rows.note !== 'POS' ? " (".concat(rows.note, ")") : ''), /*#__PURE__*/react.createElement(TableCell/* default */.A, null, " FC ", rows.amountFC), /*#__PURE__*/react.createElement(TableCell/* default */.A, null, rows.rate), /*#__PURE__*/react.createElement(TableCell/* default */.A, null, "$", rows.amountUsd !== undefined && rows.amountUsd !== '' ? rows.amountUsd : rows.total)))))))), /*#__PURE__*/react.createElement("br", null), /*#__PURE__*/react.createElement(Table/* default */.A, null, /*#__PURE__*/react.createElement(TableHead/* default */.A, null, /*#__PURE__*/react.createElement(TableRow/* default */.A, null, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      backgroundColor: 'black',
      color: 'white',
      textAlign: 'center'
    },
    colSpan: 7
  }, "POS Daily Sell")), /*#__PURE__*/react.createElement(TableRow/* default */.A, null, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray'
    }
  }, "#"), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray'
    }
  }, "User"), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray'
    }
  }, "Customer"), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray'
    }
  }, "Total FC"), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray'
    }
  }, "Total $"))), /*#__PURE__*/react.createElement(TableBody/* default */.A, null, posFiltered.map(item => {
    var _item$customerName, _item$customerName2, _item$amountTotalFc, _item$amountTotalUsd;
    return /*#__PURE__*/react.createElement(TableRow/* default */.A, {
      key: item._id
    }, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
      style: {
        border: '1px solid gray'
      }
    }, "S-", String(item.factureNumber).padStart(6, '0')), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
      style: {
        border: '1px solid gray'
      }
    }, item.Create), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
      style: {
        border: '1px solid gray'
      }
    }, typeof item.customerName === 'string' ? item.customerName : ((_item$customerName = item.customerName) === null || _item$customerName === void 0 ? void 0 : _item$customerName.Customer) || ((_item$customerName2 = item.customerName) === null || _item$customerName2 === void 0 ? void 0 : _item$customerName2.customerName) || '', (item.status === 'Refunded' || item.refundFC > 0 || item.refundUSD > 0) && /*#__PURE__*/react.createElement("span", {
      style: {
        color: '#d32f2f',
        fontSize: '11px',
        marginLeft: '6px',
        fontWeight: 'bold'
      }
    }, "(", item.status === 'Refunded' ? 'Refunded' : 'Partially-Refunded', ")")), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
      style: {
        border: '1px solid gray'
      }
    }, /*#__PURE__*/react.createElement("span", null, "FC "), (_item$amountTotalFc = item.amountTotalFc) === null || _item$amountTotalFc === void 0 ? void 0 : _item$amountTotalFc.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
      style: {
        border: '1px solid gray'
      }
    }, /*#__PURE__*/react.createElement("span", null, "$ "), (_item$amountTotalUsd = item.amountTotalUsd) === null || _item$amountTotalUsd === void 0 ? void 0 : _item$amountTotalUsd.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')));
  }), totalCreditSalesFC > 0.01 && /*#__PURE__*/react.createElement(TableRow/* default */.A, {
    sx: {
      backgroundColor: '#fffbeb'
    }
  }, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      fontWeight: 'bold',
      color: '#b45309'
    },
    colSpan: 3
  }, "POS Daily Credit Sales (Unpaid Balance Due)"), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      fontWeight: 'bold',
      color: '#b45309'
    },
    colSpan: 2
  }, "FC ", totalCreditSalesFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','))), /*#__PURE__*/react.createElement(TableRow/* default */.A, {
    sx: {
      backgroundColor: '#fcfcfc'
    }
  }, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      fontWeight: 'bold'
    },
    colSpan: 3
  }, "POS Gross Sales Total"), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      width: '200px',
      textAlign: 'left',
      fontWeight: 'bold'
    }
  }, /*#__PURE__*/react.createElement("span", null, "FC "), /*#__PURE__*/react.createElement("span", null, isNaN(totalGrossPosFC) ? '0.00' : totalGrossPosFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','))), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      width: '200px',
      fontWeight: 'bold'
    }
  }, /*#__PURE__*/react.createElement("span", null, "$ "), /*#__PURE__*/react.createElement("span", null, isNaN(totalGrossPosUSD) ? '0.00' : totalGrossPosUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')))), /*#__PURE__*/react.createElement(TableRow/* default */.A, {
    sx: {
      backgroundColor: '#fff5f5'
    }
  }, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      color: '#d32f2f',
      fontWeight: 'bold'
    },
    colSpan: 3
  }, "POS Refund Total (Cash Returned)"), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      width: '200px',
      textAlign: 'left',
      color: '#d32f2f',
      fontWeight: 'bold'
    }
  }, /*#__PURE__*/react.createElement("span", null, "-FC "), /*#__PURE__*/react.createElement("span", null, isNaN(totalRefundPosFC) ? '0.00' : totalRefundPosFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','))), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      width: '200px',
      color: '#d32f2f',
      fontWeight: 'bold'
    }
  }, /*#__PURE__*/react.createElement("span", null, "-$ "), /*#__PURE__*/react.createElement("span", null, isNaN(totalRefundPosUSD) ? '0.00' : totalRefundPosUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')))), /*#__PURE__*/react.createElement(TableRow/* default */.A, {
    sx: {
      backgroundColor: '#f0f7ff'
    }
  }, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      fontWeight: 'bold'
    },
    colSpan: 3
  }, "POS Received Total (Net Cash in Hand)"), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      width: '200px',
      textAlign: 'left',
      fontWeight: 'bold',
      color: '#1565c0'
    }
  }, /*#__PURE__*/react.createElement("span", null, "FC "), /*#__PURE__*/react.createElement("span", null, isNaN(totalPosFC) ? '0.00' : totalPosFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','))), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      width: '200px',
      fontWeight: 'bold',
      color: '#1565c0'
    }
  }, /*#__PURE__*/react.createElement("span", null, "$ "), /*#__PURE__*/react.createElement("span", null, isNaN(totalPosUSD) ? '0.00' : totalPosUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')))), /*#__PURE__*/react.createElement(TableRow/* default */.A, null, /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray'
    },
    colSpan: 3
  }, "POS Cash Out Total"), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      width: '200px',
      textAlign: 'left'
    }
  }, /*#__PURE__*/react.createElement("span", null, "FC "), /*#__PURE__*/react.createElement("span", null, isNaN(returnFC) ? '0.00' : returnFC === null || returnFC === void 0 ? void 0 : returnFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','))), /*#__PURE__*/react.createElement(TableCell/* default */.A, {
    style: {
      border: '1px solid gray',
      width: '200px'
    }
  }, /*#__PURE__*/react.createElement("span", null, "$ "), /*#__PURE__*/react.createElement("span", null, isNaN(returnUSD) ? '0.00' : returnUSD === null || returnUSD === void 0 ? void 0 : returnUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')))))))), /*#__PURE__*/react.createElement(TabPanel/* default */.A, {
    value: "2"
  }, /*#__PURE__*/react.createElement(Card/* default */.A, {
    style: {
      width: '440px',
      maxWidth: '100%'
    }
  }, /*#__PURE__*/react.createElement(CardContent/* default */.A, {
    style: {
      display: 'block'
    }
  }, /*#__PURE__*/react.createElement("div", {
    style: {
      display: 'flex',
      gap: '10px',
      alignItems: 'center',
      flexWrap: 'wrap',
      marginBottom: '12px'
    }
  }, /*#__PURE__*/react.createElement(LocalizationProvider/* LocalizationProvider */.$, {
    dateAdapter: AdapterDayjs/* AdapterDayjs */.R
  }, /*#__PURE__*/react.createElement(DemoContainer/* DemoContainer */.j, {
    components: ['DatePicker', 'DatePicker']
  }, /*#__PURE__*/react.createElement(DatePicker/* DatePicker */.l, {
    required: true,
    name: "date",
    value: dayjs_min_default()(date),
    onChange: date => setDate(date),
    format: "YYYY",
    label: '"year"',
    views: ['year']
  }))), /*#__PURE__*/react.createElement("select", {
    value: selectedTerminal,
    disabled: !canViewAllTerminals,
    onChange: e => {
      if (canViewAllTerminals) setSelectedTerminal(e.target.value);
    },
    style: {
      height: '42px',
      padding: '0 12px',
      borderRadius: '6px',
      border: '1px solid #cbd5e1',
      fontWeight: 700,
      color: '#15803d',
      backgroundColor: '#f0fdf4'
    }
  }, canViewAllTerminals && /*#__PURE__*/react.createElement("option", {
    value: "ALL"
  }, "All POS Terminals"), (posTerminals.length > 0 ? posTerminals : canViewAllTerminals ? [{
    name: 'POS ONE',
    cashierName: ''
  }] : []).map(t => /*#__PURE__*/react.createElement("option", {
    key: t._id || t.name,
    value: String(t.name).toUpperCase()
  }, String(t.name).toUpperCase(), t.cashierName ? " (".concat(t.cashierName, ")") : '', !canViewAllTerminals ? ' [Locked]' : '')), !canViewAllTerminals && posTerminals.length === 0 && /*#__PURE__*/react.createElement("option", {
    value: "__UNASSIGNED__"
  }, "No POS Terminal Assigned"))), /*#__PURE__*/react.createElement("section", {
    style: {
      width: '100%',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/react.createElement("ul", {
    style: {
      listStyleType: 'none'
    }
  }, /*#__PURE__*/react.createElement("li", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      cursor: 'pointer'
    }
  }, " ", /*#__PURE__*/react.createElement("span", null, /*#__PURE__*/react.createElement(Square, {
    style: {
      color: 'blue'
    }
  })), " ", /*#__PURE__*/react.createElement("span", {
    style: {
      color: 'blue'
    }
  }, "Total Sales: $ ", totalRevenue === null || totalRevenue === void 0 ? void 0 : totalRevenue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','))), /*#__PURE__*/react.createElement("li", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      cursor: 'pointer'
    }
  }, " ", /*#__PURE__*/react.createElement("span", null, /*#__PURE__*/react.createElement(Square, {
    style: {
      color: 'Orange'
    }
  })), " ", /*#__PURE__*/react.createElement("span", {
    style: {
      color: 'Orange'
    }
  }, "Item Cost: $ ", totalCost === null || totalCost === void 0 ? void 0 : totalCost.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','))), /*#__PURE__*/react.createElement("li", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      cursor: 'pointer'
    }
  }, " ", /*#__PURE__*/react.createElement("span", null, /*#__PURE__*/react.createElement(Square, {
    style: {
      color: 'green'
    }
  })), " ", /*#__PURE__*/react.createElement("span", {
    style: {
      color: 'green'
    }
  }, "Net Profit: $ ", (_ref16 = totalRevenue - totalCost) === null || _ref16 === void 0 ? void 0 : _ref16.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','))), /*#__PURE__*/react.createElement("li", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      cursor: 'pointer'
    }
  }, " ", /*#__PURE__*/react.createElement("span", null, /*#__PURE__*/react.createElement(Square, {
    style: {
      color: 'red'
    }
  })), " ", /*#__PURE__*/react.createElement("span", {
    style: {
      color: 'red'
    }
  }, "Tax: $ ", totalDailyExpenses === null || totalDailyExpenses === void 0 ? void 0 : totalDailyExpenses.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','))))))), /*#__PURE__*/react.createElement("br", null), /*#__PURE__*/react.createElement(Card/* default */.A, {
    sx: {
      width: '100%',
      height: '300px',
      color: 'white',
      boxShadow: '1px 1px 2rem rgba(0, 0, 0, 0.3)'
    }
  }, /*#__PURE__*/react.createElement(CardContent/* default */.A, null, /*#__PURE__*/react.createElement(LineChart/* LineChart */.b, {
    height: 300,
    series: [{
      data: normalizeSortArrayByMonthPayment.map(row => row.total),
      label: 'Income',
      id: 'uvId'
    }, {
      data: normalizeSortArrayByMonthTotalExpensesAll.map(row => row.total),
      label: 'Tax',
      id: 'pvId'
    }],
    xAxis: [{
      scaleType: 'point',
      data: monthsOfYear,
      stroke: '#fff'
    }],
    colors: palette1,
    onAxisClick: (e, monthsOfYear) => handleClick(2, monthsOfYear)
  }))))) : /*#__PURE__*/react.createElement("div", null, /*#__PURE__*/react.createElement("section", {
    style: {
      position: 'relative',
      float: 'right',
      margin: '10px'
    }
  }, /*#__PURE__*/react.createElement(Close/* default */.A, {
    onClick: () => handleClick(1, ''),
    className: "btnCustomer",
    style: {
      fontSize: '40px'
    }
  })), /*#__PURE__*/react.createElement(PosReportInvoice/* default */.A, {
    onMonth: monthAllRevenueExpenses,
    onInvoice: terminalScopedInvoices,
    onMonthOption: Month,
    OnAllSelection: All,
    itemCatalog: itemCatalog
  }))))))));
}
/* harmony default export */ const AdminView1_ReportPos = (ReportPos);

/***/ },

/***/ 67638
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   R: () => (/* binding */ resolvePosTerminalAccess),
/* harmony export */   m: () => (/* binding */ ticketMatchesTerminal)
/* harmony export */ });
/**
 * Shared client-side helper to resolve Multi-POS Terminal access & isolation
 * from the logged-in user, their Grant Access doc, and the active POS terminals list.
 */
function resolvePosTerminalAccess(_ref) {
  var _user$data, _user$data2, _user$data3;
  var user = _ref.user,
    grantAccessDoc = _ref.grantAccessDoc,
    _ref$terminals = _ref.terminals,
    terminals = _ref$terminals === void 0 ? [] : _ref$terminals;
  var userName = String((user === null || user === void 0 || (_user$data = user.data) === null || _user$data === void 0 ? void 0 : _user$data.userName) || '').trim();
  var userRole = String((user === null || user === void 0 || (_user$data2 = user.data) === null || _user$data2 === void 0 ? void 0 : _user$data2.role) || '').trim().toUpperCase();
  var userId = String((user === null || user === void 0 || (_user$data3 = user.data) === null || _user$data3 === void 0 ? void 0 : _user$data3.id) || '').trim();
  var isMaster = userName === 'GG' || userRole === 'CEO';
  var canViewAllTerminals = isMaster || Boolean((grantAccessDoc === null || grantAccessDoc === void 0 ? void 0 : grantAccessDoc.posViewAllTerminals) === true);
  var activeTerminals = (Array.isArray(terminals) ? terminals : []).filter(t => t && t.isActive !== false);
  var normUser = userName.toUpperCase();
  var assignedTerminal = activeTerminals.find(t => userId && String(t.cashierId || '').trim() === userId) || activeTerminals.find(t => normUser && String(t.cashierName || '').trim().toUpperCase() === normUser) || null;
  return {
    canViewAllTerminals,
    isLocked: !canViewAllTerminals,
    assignedTerminal,
    visibleTerminals: canViewAllTerminals ? activeTerminals : assignedTerminal ? [assignedTerminal] : []
  };
}
function ticketMatchesTerminal(ticket, terminalName) {
  var isDefaultTerminal = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;
  if (!terminalName || terminalName === 'ALL') return true;
  var target = String(terminalName).trim().toUpperCase();
  var raw = String((ticket === null || ticket === void 0 ? void 0 : ticket.posTerminalName) || '').trim().toUpperCase();
  if (raw === target) return true;
  if (!raw && (isDefaultTerminal || target === 'POS ONE')) return true;
  return false;
}

/***/ },

/***/ 20453
(module) {

module.exports = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAyAAAAJYCAIAAAAVFBUnAAB1tklEQVR42u3d6VcbZ4Lv8ZKEFkAgVrHL7BiwsbFjG++JEztLp7d0T889M/Nq/o7+W+ace86990Xf6U7PdNJJHHecYDvGeMHG7BYGS6xiEYsA7bovnptKWQIhiQIEfD8nJ4cqSqWnHpWon5/nqac0GxsbEgAAANSjpQoAAADURcACAABQGQELAABAZQQsAAAAlRGwAAAAVEbAAgAAUBkBCwAAQGUELAAAAJURsAAAAFRGwAIAAFAZAQsAAEBlBCwAAACVEbAAAABURsACAABQGQELAABAZQQsAAAAlRGwAAAAVEbAAgAAUBkBCwAAQGUELAAAAJURsAAAAFRGwAIAAFAZAQsAAEBlBCwAAACVEbAAAABURsACAABQGQELAABAZQQsAAAAlRGwAAAAVEbAAgAAUBkBCwAAQGUELAAAAJURsAAAAFRGwAIAAFAZAQsAAEBlBCwAAACVEbAAAABURsACAABQGQELAABAZQQsAAAAlRGwAAAAVEbAAgAAUBkBCwAAQGUELAAAAJURsAAAAFRGwAIAAFAZAQsAAEBlBCwAAACVEbAAAABURsACAABQGQELAABAZQQsAAAAlRGwAAAAVEbAAgAAUBkBCwAAQGUELAAAAJURsAAAAFRGwAIAAFAZAQsAAEBlBCwAAACVEbAAAABURsACAABQGQELAABAZQQsAAAAlRGwAAAAVEbAAgAAUBkBCwAAQGUELAAAAJURsAAAAFRGwAIAAFAZAQsAAEBlBCwAAACVEbAAAABURsACAABQGQELAABAZQQsAAAAlRGwAAAAVJZBFQDYL4FAYHV11ePxeL1er9fr8/l8Pp/X6/X7/aFQKBQKSZLk9/vl7fV6vUaj0Wq1GRkZGRkZRqPRZDKZTCaj0Wg0Gs1mc05OjslkomIB7DsCFoC9EA6Hl5eXFxcX3W738vKyx+PxeDw+n0/1N9LpdDk5OWazOTc3N/8ner2ejwDAXtJsbGxQCwBUF4lEFhcXXS6Xy+VaXFxcXl4Oh8P7VRiz2VxQUFBcXGy1WouLizMy+LclgN1FwAKgmnA4PDs7Oz09LXJVMBhMw0JqNJrCwkKr1VpaWlpeXm4wGPjgAKiOgAVgp1ZXVycnJycmJqanpwOBQMr70el0YkyVwWAQnXp6vV6r1Wo0Go1GEw6HI5GI3++XJE0wGPD5/T6fz7vhDQZTf0eNRmO1WisqKiorKwsLCzUaDZ8mAFUQsACkyO12j42NjY2NLS8vJ/XCnJyc3NxcMVJKZjQadTpdCsUIhkLr6xtr6+srKytrHs/a2tr62trammdlZSWpTkmTyVRdXV1dXV1WVkbSArBDBCwAyVleXn79+vXr168TzFUZGRnFxcUFBQX5+fkFBQV5eXm7NwQqFAoHQ6FgKByJRCKRyOrqyvLS0tLS0vLy0uLCgtfrTWQnImnV1NSUlpaStACkhoAFICGBQGBsbGxkZMTlcm27sdlstlqtJSUlVqu1oKBg72NKOBwOBP9/0pJXrnk88/Pz8/Nz8/Nzy0tLiRxFY2NjQ0NDdnY2JwCApBCwAGxjbm5ueHh4bGws/viqjIyMsrIyMZ4pNzc3TQofCoUDoVAwGIpa7/P5ZmdmZqanZmam47dsaTSaioqKxsZGm82m1TI5M4CEELAAbC4cDr9586avr29ubi7OZllZWdXV1TabraSkJLVBVHsgEokEgqFgMBRWNGjJ3G739NSk0+FYXl6KsxOz2dzc3NzU1MSNhwC2RcACEC0QCAwPDw8MDHg8nq22EbmqpqbGarUeoIFKwVA4EAiGthj8vrqy4nQ64ictvV7f2NjY2tpqNps5VQBshYAF4Gd+v7+/v7+/v1/5gBolrVZrs9mamprKy8sP7gDwUDgcCASDoS3vMVxeWnr9evTN+NhW9aDRaOrr60+dOpU+naEA0goBC4AkSVIgEOjv7+/r69sqUuTl5TU2NtbX1x+ah/2FwxF/IBgMhbbeIDzhdL5+bXfNzm66ATELwFYIWMBRFwqFBgYGent7t3oyYGVl5YkTJ8rLyw/n4YfDfv+WnYbC6urKyPDQ+NhYaLM0ptVqGxsbT58+nZWVxekEQCBgAUfa2NjY48ePNx1rpdPp6urqTpw4kZeXd+jrIRQK+wKBcDgSZxufzzdqf2V/NbLpXYcZGRmnTp06ceJE2o70B7CXCFjAETU/P//o0aPZzTq/dDpdc3NzW1vboekNTJA/EAwEg5F4KUsKh8Njr0cH+vs3NtZjf5udnX3u3Lna2lpOMOCII2ABR47P53v8+PHIyEjsr3Q63fHjx0+ePHlke7sikYgvEIydNytKKBQatb8aGhzYtDXLarVevnw5Pz+fkw04sghYwNHy+vXrrq6u2Fig0WiOHz9+6tQpBhJJkhQMhX3+QCR+W9ZPMau/vy8Qc2eAVqtta2s7deoUPYbA0UTAAo4Kj8fz4MGDycnJ2F9VVFScP3+eFhelSETyBwKB7ZqyJDG3RV+v/dWr2EBmsVguXbpUVlZGfQJHDQELOBKGhoa6u7uDwWDUeovFcuHChcrKSqpoU6FQ2JtAU5YkSSsrKy+eP5uemor9VXNz87lz53bvEdcA0hABCzjkvF7vvXv3nE5n1HqdTtfe3n7ixAmerxdfJBLx+gOhUDiRjacmJ549fbK+Hj3+3WKxvPvuu4WFhdQncEQQsIDDzOl03rt3L3bEVXl5+eXLl3NycqiiBPkDQX8gmMiWwWDgZe+L2B5DrVbb3t7e1tZ2cGfAB5A4AhZwOIXD4e7u7oGBgaj1RqPxwoUL9fX1VFGyQuGw15dQd6EkSYsLC48fP1peWopaX1pa+t5772VmZlKfwOFGwAIOofX19e+++87lckWtr6ysvHLlCvcJpiwSiWz4AuFwQt2F4XC472Xv0GB0xs3MzLxx40ZJSQn1CRxiBCzgsJmenr57925Ut6BOpzt37lxLSwv1s3NefyCYwN2Fgss12931MGpUllarPXfuXGtrK5UJHFYELOBQefny5ZMnT6K6sQoLC69fv34UnnizZxIfkiVJUsDvf/r0sePNm6j1NTU1V69e5e5C4FAiYAGHRDgc/vHHH2PnZ29sbLx48SLTXaouEAz5/IHEtx+1v+p59jSqe7GoqOjmzZsMyQIOHwIWcBj4/f7vvvtu6u1JmHQ63aVLlxoaGqifXRIKhb0+fyTh7RcXFn58cH99fU250mw237x5k1legUOGgAUceKurq7dv315eXlauzMnJuXHjBhMv7bZQOOz1+SMJhyy/z9f18MeZmWnlSr1ef+PGjYqKCuoTODQIWMDB5na7v/7666gvcklJyQcffGA0GqmfPZDU9A2SJEUikec9z16NDCtXajSaa9eu1dXVUZ/A4UDAAg6wubm527dv+3w+5cq6urqrV68yP/teCocjGz5/4hlLkiT7q5GeZ0+jXnLp0qXjx49Tn8AhQMACDqrp6ek7d+4EAm+Nsz5z5szp06epnL2XQsaanpp6+OP9qAdEvvPOO21tbdQncNARsIADyeFw3L17NxT6eTYmjUZz9epVpmjfR8mOx5Ikacnt7vwhetKytra2d955h/oEDjQCFnDwTE5Ofvvtt8ob/rVa7Y0bN2w2G5Wzv0Kh8IbPn9RLPJ7V77/7R9RMpKdOnTp79iz1CRxcjNIADhjRM6hMVzqd7sMPPyRdpQOdTmsyGpJ6idmc8/4Ht8xvP3j7xYsXvb291CdwcBGwgIPE5XLdvn1b2TOo1+s/+eSTsrIyKidNZOi0RoM+qZdkZmW9/8Ety9tT7T958qSvr4/6BA4oAhZwYMzPz3/zzTdR6eqjjz4qLi6mctKKPkOnz0hu6nyj0fjue+9bLHnKld3d3cPDw9QncBARsICDwePxfPvtt8p7BkXPIOkqPRkN+gxdcn9gjUbjuzfez8nNVa788ccfHQ4H9QkcOAQs4ADw+XzffPON8pYUnU5369Ytq9VK5aQto8Gg1WqSe4nR+O67N8xms7wmEoncvXt3bm6O+gQOFgIWkO5CodCdO3eUT8LRarXvv/8+467SnEYjmQwGTZKvyszKeu/GB5lZWcoT4Ntvv11dXaVKgQOEgAWku87OztnZWeWay5cvV1ZWUjPpT6vVGI36ZF+VmZV17fp7ev3PL/R6vbFT9gNI668/VQCksxcvXoyNjSnXnDlzpqGhgZo5KDJ0On1GRrKvslgsl69cUz7vaHl5+YcffkhqpngA+4iABaSvycnJZ8+eKdc0NDTwJJwDx2jISOHRkNaSknPnO5RrJiYmos4HAGmLgAWkqdXV1e+//17ZYlFeXn758mVq5iAyGfQpvOpYdfWJk289l/DFixfj4+PUJ5D+CFhAOgoGg3fu3FGOuTGbze+9914KDSFIB1qtxphSxmppPVHx9ni7e/fuLS0tUaVAun/rqQIgDT169MjtdsuLOp3ugw8+MBqN1MzBpc/Q6XSp/Mm90HExVzE5ViAQiHrON4A0RMAC0s74+HjU/N1XrlwpKCigZg46k0Gv0ST9qowM/eWr15U3Fbrd7u7ubuoTSGcELCC9rK2tPXjwQLmmtbW1rq6OmjkENBqNQZ9KR2FOTs75jovKNYODg8zwDqQzAhaQRiKRyA8//KAcelVQUPDOO+9QM4eGPkOnS2kgXUVFZX1Do3LNvXv31tfXqVIgPRGwgDTS19c3MzMjL2ZkZLz33ns6ne4IV8khlNpod0mSTp1ut+TlyYs+n+/+/fvUJ5CeCFhAulhZWYma5ejChQsWi4WaOWS0Wo1en5HCC3U6XcfFy8rAPTEx8erVK6oUSMdvOlUApIn79+8rbw2rrq5uamqiWg4lQ0aGJoXh7pJksVhOnW5Xrunu7lY+BRxAmiBgAWlhaGhI2TloNBovXbpEtRxWGo1kSKkRS5Kk+oZGq7VEXvT5fA8fPqRKgXRDwAL239ra2uPHj5VrOjo6TCYTNXOI6TN0Wq0mtde+c/68sqNwfHz8zZs3VCmQVghYwP7r7u4OBALyYmVlJfMyHAVGfYqj3c3mnKhH6Dx69IipR4G0QsAC9tnMzMzY2Ji8qNfr6Rw8InQ6rS7VZx81Nh0vKCiUFz0eT29vL1UKpA8CFrCfIpFIV1eXcs2ZM2fMZjM1c0QYDCmOxNJoNGfPnVeu6e3t9Xg8VCmQJghYwH4aHh5eXFyUFy0WS3NzM9VydOi02tQeUChJUn5+fm1dvbwYCoWiRvIB2EcELGDfBAKBqImvOjo6tFq+lUdLyrcTSpJ0su2U3mCQF8fGxmZnZ6lSIB3wpxzYN319fV6vV1602WwVFRVUy1Gj06Y+EstoNJ44cVK55unTp1QpkA4IWMD+8Pl8/f39P38VtdoLFy5QLUeTXp/605DqGxpzcnPlxZmZmcnJSaoU2HcELGB/vHz50u/3y4uNjY05OTlUy9GUoUt9TiyNRhM1ZUNUvzOAfUHAAvbB+vq6svlKp9OdPn2aajnK9Bmpj8SqqrLl5efLi3Nzc8w7Cuw7AhawD/r6+pTTQh4/fjwrK4tqOcoydDrNDl5+8uQp5eLz58+pUmB/EbCAveb3+4eHh+XFjIyMU6dOUS1HnEYjZWSkPhKrrLy8sLBIXlxYWJiamqJWgX1EwAL22tDQkPLBOM3NzTx2ENLOegklSWp9+3bCly9fUqXAPiJgAXsqHA4PDAz8/A3UaltbW6kWSJKk1Wp0O5gFrbSszJKXJy9OTk4q57AFsNffaKoA2Et2u319fV1erKurY/QVZDvpJZQk6fjxFuUijVjAPiJgAXtK2XwlSdKJEyeoE8gydDv6m1xlsynz+tjY2MbGBrUK7AsCFrB35ubmlL02VVVV+Yq76wGNRrOTjKXVahsam+TFcDg8MjJCrQL7goAF7B3lzYOSJPFcZ8TaYS9hbW2dTvfzHkZGRiKRCLUK7D0CFrBHAoHA69ev5UWz2cyTBxFLGY9SoDcYqmzH5MXV1VXmawD2BQEL2CN2uz0YDMqLjY2NGo3mCNcHNqfZ8Uis2rp65WJUuymAvUHAAvaI3W6Xf9ZoNI2NjdQJNrXDRqyioiKLJU9edDgcPp+PWgX2GAEL2Aurq6tzc3PyYlVVFbMzYCs7bMGS3m7ECofDPJoQ2HsELGAvKEdfSZJUV1dHnWArGo1Gq93RH2ebzabsgB4dHaVWgT1GwAL2gjJgZWRk2Gw26gRx7LARy2gyWa0l8uLMzIzX66VWgb1EwAJ23dLSktvtlhdtNtsOB9ng0NNpd/rH2Xbs53sJI5FIVBsqgN1GwAJ23fj4uHKxtraWOkF8uh0Pw6qorFL2M0adhAB2GwEL2HUTExPyz3q9numvkIgdZiyDwVBSWiovulyuQCBArQJ7hoAF7C6v1+tyueTFyspK+geRiJ33EpaX/xzlw+Hw5OQktQrsGQIWsLuirmqVlZXUCRKx84BVVl6uXHQ6ndQqsGcIWMDuUvYPSgQsJEyr3elE/1lZ2RaLRV6kBQvY068wVQDsKmXAKiwszMzMpE6QCI1Go93xw5RKy35uxFpfX19cXKRigb1BwAJ20dLSkvIpJVVVVdQJEqdVu5dwZmaGWgX26PtLFQC7J+p6VlJSQp0gcTvvJSwsLFKmtNnZWWoV2KPvL1UA7B7l9Uyj0VitVuoEidt5wNLpdPn5BZuekAB29/tLFQC7R3k9Kygo0Ov11AkSt/MuQkmSioqL5Z/X19dXV1epWGAvvr9UAbBL1tfXPR6PvEj/IJK180Hu0tsBS5Ik5axsAHZPBlUA7JL5+XnlYjoErPn5+aWlJZ1OV1ZWZjKZ+Iz22Pr6+uzsbDgczs/PLygoSOQlWq0mHI7s5E2LioqjzoG6ujo+C2C3EbCA3RJ1S3xRUdE+Fsbj8fzwww9yl6VWq21raztz5gwf096IRCJPnjzp6+uLRP5/WiovL79+/fq203ZoNZqwtKOAZTQas7Kz19fWNj0tAewSugiB3aK8kun1+pycnP0qSTAY/Oabb5QDwsLh8PPnz3t6eviY9sbjx49fvnwppytJkqampr755ptwOBz/hRo1egnz8vI3PS0B7B4CFrBblFey/Pz8fSzJyMjI8vJy7Pre3l7lNF3YJevr6/39/ZueIaOjo/Ffq1LAypN/9vl8az+1ZgHYPQQsYFcEg8GVlRV5McEBN7tkenp60/WhUGhubo4Pa7fNzs4q264S+WhkO5+pQXo7YEmS5Ha7+VCA3UbAAnbF0tKScnF/A1acfqhtu6iwv/WvSguWJe+tBlQCFrAHCFjAroiabUj5zN29V/z2jfpK+zv0/oiIU8lxPhpBlYBlNpuV+2EqLGAPELCAXaGcAUuSpH0c4S5J0vHjx41GY+z6xsbGrKwsPqzdZrFYampqYtdnZWU1NjbGf61GjQJoNJrs7Gx5kYAF7AECFrArlNcwrVarvLztPZPJ9OGHH0Zlqerq6osXL/JJ7Y0rV65UVlYq1+Tk5Hz44YfbTu6vSguWJEnZ2eZNT04Au4R5sIBdobyGZWdnq3WZTFlRUdE//dM/jY2Nud1uvV5fXl7OgxH3kl6vv3Xr1szMzNTUVDgcLigoOHbsmE6nS+S1Go0Uiey0ANlms/TTNB0ejycSiez7OQkcbgQsYFcoA9b+9g/KdDpdfX09H80+Ki0tLS0tTf51GknaacJStqGGw+H19fX9bVUFDj26CIFdsb6+Lv9sNpupEKRMlZYmZRehJEkbGxtULLCrCFiA+kKhUDAYlBd56h/2ncFoUC56vV7qBNhVBCxAfVHTo296Bx+QMBWasIwGY5xTFIDqCFiA+qKuXrRgYSdUGYtufPskpAUL2G0ELEB9UQNcCFjYd0a6CIG9RcAC1Of3+5WLdBFi3+l0GcpZIegiBHYbAQtQXyAQUC5mZDAfCvafVvvzH/xQKESFALv7jaMKgN2W4HySwKYiO54ES9Drf+4ljEQiB7U6gAOCgAWoL6oFi4CFnVAtCylGy0f1YgNQHQELUF9U8wDPJMEOzydVdqPTEvSBvUPAAtQXDoeVi9s+0BfYSkSS1GrAUrakMgYL2G0ELEB9ymncgZ2IhHdlsBQBC9htBCxAfQbDW3MOMaAYKdulk4c7W4HdRsACdl3UmHcgcWH1AlYw+PN5qJyyAcBu4DsGqC+qBYuAhZRFjefbCeV5yLhAYLcRsAD1RQUsHkuClKnYgqWcmoGnCwC7jYAFqC8zM1O5uL6+Tp0gNWGVBrlvbGwoh3NFnaIAVEfAAtRnNpuVi6urq9QJUhCJRNQa5L62thbnFAWgOgIWoL6srCzlIGKPx0OdIAUh9QZgra29dRISsIDdRsACdkV2drb8My1YSE1YvUmw1t5O+crzE8BuIGABuyInJ0f+mYCF1IRC6rVgKQKWVqslYAG7jYAF7AqLxSL/7PF4fD4fdYJkqdhFuLTkln/Ozc3l+ZjAbiNgAbuisLBQubiwsECdICkqNl+Fw+GlpaWtTk4Au4GABewKAhZ2KBhSs/lKeTdiQUEB1QvsNgIWsCvy8vKUNxLOz89TJ0hKKKza85jdi4vKRVqwgD1AwAJ2hU6ny8vLkxcJWEhKJBJR8RZCt5uABew1AhawW4qKiuSfV1dXo2Z6BOJQcQCWJEmu2Vn555ycHJ6TA+wBAhawW8rKypSLU1NT1AkSpOIArPX1NeVUt1GnJYBdQsACdkt5eblykYCFxIVCqg3AUjZfSQQsYK8QsIDdkpmZqZwNa3p6mjpBIoKhUES9vc3OzCgXS0tLqWFgDxCwgF2kbC1YX19XzkUEbCWo6gCs2dmfA5bFYmEOd2BvELCAXRTVHTMxMUGdYFsq9g+63W6v17vVCQlg9xCwgF1UUVGhnA1rfHycOkF8wVA4ol4H4eSEU7lYWVlJDQN7g4AF7CKDwaAc8uJyuTY2NqgWxBEMhlTc26Si0TQjI6OiooIaBvYGAQvYXTabTbn45s0b6gRbiUSkoHr9g57V1eXlJXmxoqJCp9NRycDeIGABu+vYsWPKRQIW4lAxXUmSNPF2/2DUqQhgVxGwgN2VnZ2tfDLJ9PS03++nWrAptfsHfw5YGo2mqqqKGgb2DAEL2HXKloNwODw2NkadIFY4EgmFVZugwbO6urCwIC+WlpbyhBxgLxGwgF1XV1enXHz16hV1gljqNl+Nj7+V42tra6lhYC8RsIBdl5OTY7Va5UWXy7WyskK1IEpg1wKWTqerqamhhoG9RMAC9kJ9fb1y0W63UydQCoZCEfXmv3K5ZtfX1uRFm81mMBioZGAvEbCAvVBTU6OccZSAhSjqNl+9eXucX1QnNYA9kEEVAHvAaDRWVVXJczR4PJ6ZmRkeu7uwsPDy5ctIJNLa2qrsRU3Z9PT04OCgTqc7depUXl7eQamHcDgSUu/5g8Fg0Ol0Ks89JnAH9h4BC9gjdXV1ykmwhoaGjnjACgQCX3/9tc/nkyTpzZs3169f3+E4oZGRkQcPHoiOtunp6T/84Q/KVsO0ropgUMW9Od68CQYD8mJtbe1BqQfgMOFbB+wRm82WlZUlL46Pjx/xx+YsLy+LdCVJUjgcvnv37uPHj8MpzVMQCoV+/PHH+/fvy8OY1tfXPR7PgagHdWdvlyTJbh9RLjY1NfHtA/YeAQvYqy+bVtvY2CgvhsPhkZGRo1whFoslamamly9f/vWvf52cnExqPw6H4y9/+cvQ0JByZVZWltlsPhD1EAyFVHy688L8/JLbLS9ardaCggK+fcDeI2ABe6epqUmj0ciLQ0NDKt44duDo9foPP/zQZDIpVy4tLX3zzTd/+9vf7HZ7IBCI83K/3z8yMvLXv/71zp07q6uryl9lZWV9+OGHB6Z/MKBm/2BU89Xx48f53gH7gjFYwN7Jzs6uqqpyOBxicW1tzel0Rj0N+kgpKir69NNP79y5s7S0pFw/Nzc3Nzen0+mKi4uLi4tFW5derw8EAl6vd3l5WWywaX9iYWHhBx98kJ2dfSBqIBgKhdUL2T6fz/nT2SVJktFoZPorYL8QsIA9dfz4cYfiEjg4OHiUA5YkSbm5ub/+9a8fPXoU1ccnSVIoFJqZmZmZmUlwVxqN5sSJE2fPnj1AY7oDATVHX429HlWGzsbGRp1Ox5cO2BcELGBPVVRU5OTkyF1ak5OTbrc7Pz//KNeJTqe7dOlSQ0PDo0ePXC5XajspKyu7cOHCwRpvFAqHVXz4YDgcfvWK/kEgXej++Mc/UgvAnhFjsJTjuEOhkPJp0EdWdnZ2Y2NjaWmp3+9fXV1NcHSaVqs9duzYlStXTp8+nZmZebAO2e8Pqtg/6HgzPq6YX7Sqqqq5uZnzCtgvtGABe62xsbGnp8fv94vF0dHRs2fPKmdwOMrKysrKysp8Pp/D4ZiZmXG5XKurq1FjrbRabW5urtVqLSsrq6qqOqAPgQmHI+rOzjA0NKhcPHHiBKcTsI8IWMBe0+v1TU1NL1++FIvhcLi/v//cuXPUjMxoNDY0NDQ0NIj62djYEDNmaTQag8GQlZWlvBnzgPKrOrnozPT0suJGgaKiorKyMk4kYB8xTQOwD1paWpQDsYeHh+NPSXCUabXa7OzsgoKCgoKC/Pz87OzsQ5CuIpFIUNWHDw7TfAWkGQIWsA+ys7OV98/7/f7h4WGq5ejwqzr3ldvtnp39+V5Ls9lcXV1NJQP7i4AF7I+TJ08qF/v7+8Pq3VCGdBaJRAKqNl8NDQ4oF1tbW3n4ILDv+BIC+6OgoKCiokJeXFtbO+JPzjk61G2+WllZdjp+foi4wWBQPpEJwH4hYAH7pq2tTbn44sULGrEOPdWbrwb6+pSLra2ter2eegb2HQEL2DdlZWWlpaXyIo1YR4G6zVcez6rT+fODAQwGQ2trK5UMpAMCFrCf2tvblYu9vb00Yh1i6jdf9fcrZ2Q9fvz4AZ0VDDh8CFjAfiorK7NarfKix+MZHR2lWg4r1Zuv3oz/PHV7RkYGszMA6YOABeyz06dPKxefP39OI9ahFN7l5quWlhaTyUQ9A2mCgAXss8rKyuLiYnlxdXXVbrdTLYePys1XqzRfAWmNgAXsv6iRWD09PSFVn1KHfRcOqzx1+8veF8rmq+bmZpqvgLRCwAL2X2VlZUlJiby4trY2ODhItRwmflUfheR2LypvHtTr9VHz1gLYdwQsIC288847ysUXL174/X6q5XAIhcPBkJrj6npfPFcunjhxguYrIN0QsIC0UFJSUlVVJS/6fL6+tyeQxMHl96s5+srlmp2d+fnJgyaTidFXQBoiYAHp4uzZs8rFvr6+jY0NquWgC4ZCofAuNl+dOnWKqduBNETAAtJFQUFBbW2tvBgMBl+8eEG1HHTqNl9NTDgXFxbkxezs7ObmZioZSEMELCCNnDlzRqPRyItDQ0MrKytUy8EVCIbCinv9digSibx8O3OfOXNGq+XPOJCO+GYCaSQ3N7epqUleDIfDjx8/ploOqEhE5bmvRu2vVld/Dtx5eXn19fXUM5CeCFhAejlz5oxySM2bN29mFCOacYAEgsGIes1XAb+/72Wvcs25c+eU7Z0A0goBC0gvJpPp1KlTyjWPHj1S8TqNvRGJRNRtvurv71PO3FFeXq687RRAuiFgAWmntbXVbDbLiwsLCzw858Dx+VV+rrP91Yi8qNFozp8/TyUD6YyABaQdnU4XNe/o06dPg8HgUa2PgycUDgdVfdjRi7cfAd7Y2FhQUEA9A+mMgAWko9raWqvVKi+ur6+/fPmSajko1G2+mnO5Jiec8qJerz9z5gyVDKQ5AhaQpqL6gF6+fLm2tka1pL9AMBRWb2bRSCTyvOepck1bW1tmZib1DKQ5AhaQpqxWa01NjbwYDAa7u7upljSn+tQMr0ftbrdbXjSbzTwYBzgQCFhA+jp37pxOp5MXx8bGpqenqZZ0pu7UDH6//2XvWzOLvvPOO8pTAkDaImAB6ctsNp8+fVq55uHDh2FVH2wHFYXDKk/N8LL3uXJqhrKyMuXDlACkMwIWkNZOnDiRk5MjLy4tLQ0MDFAt6ckXCKi4t8XFxVHF9Bwajaajo4NKBg4KAhaQ1nQ6XdRltaenZ319nZpJN8FQKBRSs3Gx5+kT5WJLS0t+fj71DBwUBCwg3VVVVVVWVsqLgUDgyZMnVEtaiag9NcPY69GFhXl5MTMzk6kZgIOFgAUcABcvXlQObbbb7bOzs1RL+ggEVB7b3vviuXLNuXPnlE+oBJD+CFjAAZCTkxN1c/6PP/7IaPc0sQtj21/4fD55saSkpL6+nnoGDhYCFnAwnDp1SvmAQrfb3dfXR7WkA3XHti8szI/aX8mLGo3m4sWLVDJw4BCwgIMhIyMj6kLb09OzurpKzeyvYFDNse2RSOTJ47emk21paeGxg8BBRMACDoyqqqrq6mp5MRQKPXz4kGrZR5FIxKdq5+Dw0ODy0pK8mJ2dzdh24IAiYAEHyYULF5SDnScmJsbGxqiW/eJXdWz72tpaf99bj/Tu6OhgbDtwQBGwgIMkOzv77NmzyjVdXV3Kyb6xZ0LhcCAYUnGHz548DoV+3qHNZjt27Bj1DBxQBCzggGlubi4qKpIXNzY2mBZrX/j8ao5tdzoc09NT8qJer2dsO3CgEbCAA0aj0Vy+fFmj0chrhoaGXC4XNbOX/IFgOKxa52AgEOh59lZKPnPmTHZ2NvUMHFwELODgKSwsbGlpUa558OCBsncJuyocUXniqxfPe7xeb5zPF8CBQ8ACDqSoFg632/3ixQuqZW+o2znocs2+Hn3roc5RLZQADiICFnAg6fX6y5cvK9f09vYuLi5SM7stoOrEV6FQ8HH3I+WaEydOKMfYATigCFjAQVVZWal8gko4HL5//z7Pz9lVkUjEr+q87S97e9c8HnkxNze3vb2degYOAQIWcIBduHAhMzNTXpyfn+/v76dado/PH1Rv3itpYWH+1ciwcs2VK1cyMjKoZ+AQIGABB5jRaIy6mf/Zs2fLy8vUzG4IhkJB9e4kCIfDjx89Us5T2tzcXFpaSj0DhwMBCzjYqqurldNRhkKh+/fvUy2qi0QiPr+adw72971cWfk5CmdnZ7/zzjvUM3Bo0BYNHHiXLl2amZnx+XxicXZ2dnBwsLm5eW/ePRAILC4uut1uj8fj9Xrl6Qa0Wq3JZMrKyrJYLHl5eXl5eft1Z5zf719YWFheXvZ4POvr6/LE9zqdzmg0Zmdn5+bm5ufnWyyWOCX0qfpUnCW3e2hwQLnmypUrPBUHOEwIWMCBl5mZef78+Xv37slrHj9+XFlZmZOTs3tv6nK53rx5Mz09vbCwkEjy0Ov1JSUllZWVx44d24MpNCORyMzMjMPhmJqacrvdibxEr9eXlpZWVFRUV1dnZWUpfxUKhYNBNTsHux91KSutoaGhoqKCMxk4TDQbGxvUAnAIfPPNN5OTk/JiSUnJJ598onqj0cbGxvDw8MjIiEdx71uyysrKmpqaqqurtVr1Ryl4PJ7h4eFXr16tr6/vpITNzc02m02r1UYi0rrXp2LzVd/L3oH+PnkxMzPzs88+MxqNnMPAYULAAg6JtbW1zz//XPng5/Pnz584cULF/b948eLVq1dqTRmfnZ196tSpxsZGtWLW6urq8+fP7Xa7WmEoJyfn9OnTlbZjKk58tbi4+I9vv1GW8P333+ehzsDhQ8ACDo9Xr14pOwp1Ot1vfvMbi8Wyw92GQqHe3t7e3t740Uqr1WZlZRkMBr1eHwqFgsGgckjWViwWS0dHxw47yAKBwIsXL/r6+uJPAxZVwlAotL6+Lo9di1PC9jPvWEtKdv4BhUKhb7/5amVlRV5TX19/7do1Tl3g8CFgAYfKnTt3HA6HvFhcXPyLX/xiJ01Ec3NznZ2dW039kJOTU1lZWVpaWlBQkJubG9sjGQgElpaW5ubmpqenp6amAlvM0tnQ0HDhwgWDwZBCCaenp+/du7dVl6XFYqmsrCwpKSksLDSbzZuW0O12yyUMBje/VbC2ru50+9kdTlL14nnP8NCgvJiVlfXZZ5+ldtQA0hwBCzhUNjY2/vKXvyhbZc6ePXvq1KnU9tbX1/f48ePYHjej0VhfX9/Y2Jifn5/43kKh0MTExPDw8MTEROxvc3Nzb9y4UVBQkFQJnz9/3tPTE1tCk8nU2NhYX1+fl5eXVAmdTufw8LByNJvMbDZfvnrNYslLrTLn5lx3/3FHuebDDz9kbDtwWBGwgMNmbGzs7t278qJWq/3Vr36VbHAJh8P37t0bHR2NWm80GltbW1tbW3cyp8DS0lJPT8/Y2FjU+oyMjHfffddmsyWyk1Ao1NnZGbuTzMzMtra248eP63S6lEs4NTXV2dkZO0w+IyOj4+Kl8orKZHcYDAZvf/2Vx7Mqr2lqaop6miSAw0T3xz/+kVoADpP8/Hy32720tCQWI5GIy+VqbGxM/I7CYDD47bffKrsaBYvFsra2Njc3ZzabCwsLUy6hyWSqqamprKxcXFxUhphwODw2Npabm7ttHBQldDqdypUajebkyZM3btwoLS3dSa9oJBL5/vvvN+0VDYfDTqcjKzs7qaY7SZKe9zydmZmWF81m8wcffLCTCAggzRGwgEOovLzcbrfLw4k2NjbC4XB5eXkirxXZZXp6WrnSbDa3tbWJ5qJwODwxMVFXV7fDmQWys7MbGho0Gs3s7KxyvcPhiJ+xNi1hTk7Ohx9+2NDQsPPUMjIyMjz88yMCi4uLo1r6pyYnzGZzXl6iGWt2Zqbn2VPlmg8++GDnNx8ASGc8Kgc4hIxG46VLl5RrXr58OTMzs+0LReNNVHapqKj49a9/rZx7MxwOd3V17bycWq22vb391q1byg7HSCRy7969TUdBid/+8MMPUSWsrKz89a9/XVRUtPMi+Xy+J0+eKNeIEkalye5HXdNTU4ns0O/zdT96qFzT2trKMweBQ4+ABRxOx44da2hokBcjkUhnZ+dWN/HJnj59GtUz2NDQcPPmTaPRaLPZlCHD6XRulYGSVVFR8ctf/jIqwN29e1c5nYGsp6fnzZs3yjWNjY03b95U6168N2/eKG8RqKysrKysrKio+OSTT5QljEQiD398sLpZCaM8edKtbACzWCw8cxA4CghYwKHV0dGhfFqOx+N5+PBhnO0nJiZ6e3uVa+rr669evSrGMxkMhrNnz0Ztr1ZR8/LyPvnkE5PJJK/x+/3fffdd1MxbExMTz58/V65pbGy8cuWKihPWK8ug0+kuXrwofs7Pz//kk08yMzPl3waDgQf378WfG2x87PWEYqCYVqu9fv06Q6+Ao4CABRxaer3+2rVryvBht9tjb7sTfD5fZ2enck1VVdXVq1eVa5qampRj25OaAWFbubm5H374oXKiqcXFxZ6eHmUJ79+/H1VC1W/Eq6ysrKmpkSQpIyPj0qVLyoQqSqjszVxZWX7Z+2KrXa15PM+eRvc2qtKPCSD9McgdOMzMZnM4HFaOIp+enq6vr4+dZKGrq0u5WV5e3ocffhjV1qLRaCoqKpaWliKRSH19fVtbm7rPOszKysrNzR0fH5fXzM7OajSa7Ozs5eXlH374QXlnn8ViiS3hToTDYZfLFQ6Hjx8/3tzcfPr06dgwlJmZmZeXpwypCwvz5eUVypYtIRKJ3L/3g3L605KSEnUb2wCkM+bBAg65cDj8xRdfzM/Py2vKy8s/+ugj5Tbz8/P//d//LS/qdLpf/vKX286V4HQ6V1dXq6qqlM08O3f//v2RkZH422i12l/+8pc7mSoiis/n++KLL0SA23Zq1ocPHw4O/jwhe2Fh0fs3b0VtM9Df1/fy5/5WvV7/29/+1mw2c0ICRwRdhMBh/5LHjPuZmprq6+tTbvP06VuTCJw6dWrbdNXT0/Ptt992dXX95S9/Uaa3nbtw4UJubm78bc6cOaNiuhI1IDePRQ3zinXu3DllVFpYmJ95+67GxYWF/r6XyjUXL14kXQFHCgELOPwsFsuFCxeUa54+fSp3CI6OjirvB8zJyTl58uS2+5RnigqFQg8fPox9WE3K9Hr9rVu3srOzt9qgubm5ra1NxfqZn58fGhqSF7VabfzDycjIiKpPZWNVMBjs6vpRuYeampr6+nrOQ+BIYQwWcCQUFRXNz8/LEx9EIhG73T49PT08PDwwMKDc8uLFi4k0DtntdnmAwfr6ek5OjopNSuJZh16v1+12K9dnZ2dfvHgx5UcrbuXu3btra2vyYltb27aTsubl5U1MTMjT0G9sbKytrZlzctbX1h53P3K7F+Uts7Kybt26tcOnRAM4cBiDBRwVGxsbn3/+udfrjbNNYWHhr371q0QGYjscjjt3fn50cVZW1j//8z+rPoLb6/XOzMysra3pdLqCgoLi4uLdGCT+P//n/5RnWzCbzb/73e8SGTs/MTFx+/btbTf76KOPEpxDH8BhQhchcFRkZma+9957caKD0Wi8fv16ggnGZrNVVFTIi+vr6+FwWPUym0ym6urq1tbW48ePW63WXboFr6ysTP754sWLCd6ZWFlZue1zqU+ePEm6Ao4mugiBIyQnJ6e8vHx6etrv90f9qqCg4NatW0lNbVVcXPzq1SuRq6qqqg7uMKPKyspQKJSVlXXmzJljx44l9ULRwLbpb+vq6i5evMi8DMDRRBchcOSEw+GxsbGJiYmVlRWNRmOxWKqqqo4dO5ZCFFhaWhodHTWZTE1NTQdumJHP53v58uXa2lpdXV1lZWVqOwmFQr29vf39/crMajabT58+3djYyMkGHFkELAAqGBkZGRkZyc7OPnPmjMViUWu3kUjk4cOHr1+/zs7Ovnz5stVqVXHPX375pcvlkiRJo9H86le/2skg/fUNn2vOtba2lqHTFhUWFhQU0HAFHHGMwQKOOp/Pt7i4uJMRVLOzs/fv33e5XGNjY99++238x/Ml5fXr10NDQ36/3+1237t3T8WjHhkZEelKkqRIJDI1NZXyriKRyNraqtmcU1Nd09jYWFhYSLoCwJ3DwJE2OTn53XffBQKB7Ozsjz/+eNsZPjelnGh0ZWWlr69PrZkU5HklJElSPidnh3w+35Mnbz0lMOXmK6/X+/e//31paUmr1V66fLmxoYGTCoBECxZwxD1//jwQCEiStLa29v3336fWjqW8C0+SpBcvXsgTRKWn4eFhn88nL1ZWVqZ8r9/9+/eXlpYkSQqHwz3PnnFGARAIWMCRppxwfH5+vqenJ4WdFBQUNChaboLB4LYPE0yfo9bpdBcvXkxtP8PDww6HQ17cjYkqABxQBCzgSDtx4oRysbe3N7WeuHfeeUev18uLCU4ltS3lnYnK/e9QfX19ZmamXPLUHlbt8/m6u7uVaxJ5xBCAI4KABRxp1dXVyvmrIpGI6PBKVmZm5qVLl7RarSRJeXl5as1QUF1dLeeqBpWGN4kpr37/+9/fvHnzt7/9bWtra2r7WVtbE72rQllZWcq7AnD4MMgdOOouXrw4MzPj8XgkScrIyCguLk5tP2I2qfX19by8vGAwuLa2FueBzQnKycn57LPPJicns7OzlRPHpyYQCNy9e3diYiIrK+u9996rqqrayd4sFktmZqaY6cZoNF67do2bBwHImAcLgLS2tvby5ctgMHj8+PGioqId7m18fPyHH34IhUJWq/XWrVsGg2GHO9zY2DAYDDvvdnz48OHg4KD4uaio6Fe/+tUOd7i8vDwwMBAOh1taWvLz8zmRAMhowQIgZWdnd3R0SJLk9Xpv377tcrlKSkquXr1qMplS2Ft3d7eYCsvlcj179kzsOTWBQODbb7+dmZnJyMi4du1adXV1yrtaWFgYGhqSF1P+t2UwGHzw4MHExITFYrl+/XrKA+QBHG6MwQLws2fPnk1MTPj9fqfTeffu3dR2ohyZNDg46Ha7Uy7P6OjozMyMJEnBYPDRo0c7ObSHDx8qbx5MeUTXw4cPR0dHfT6fy+V6+PAh5wyATRGwAPxMjMQSpqen+/r6UtjJ8ePH5Z8jkchOgpGynWmrZyonQuQhedFsNre1taWwn/Hx8VevXqlSJACHGwELwM9qamqUi0+fPk1h1oZTp05lZWXJizt5Co1a9Hq9PC+DJEkXLlxI4dHUPp/vwYMHyjXHjh3jnAGwKQIWgJ81NDQo760LhUKTk5PJ7iQjI+P8+fPyYjqM/tZqte+9915BQUF2dva5c+dSC0azs7PK+d8LCwtPnz7NOQNgUwxyB/CWq1ev/uUvf/F6vWIxtacT1tbWrq+vj4yMZGdnX7hwIeXCKO9ANBqNKewhHA6PjY0FAoHq6urf/OY3O6kZ5XykOp3u+vXrYt4vAIjFNA0Aos3Pz//444/r6+tNTU3t7e073Nvy8vL4+Hhubu6xY8eSTSRer/eLL74Qj3y+cOFCCjN5fvXVV9PT05IkZWdnf/bZZzucDn5oaKi3t1c00VVWVnKqANgKAQtAPMPDwxMTE4WFhSdOnEhh3NLKysrnn38uZm2oq6u7fv16snsIhUILCwtZWVlmsznZ146MjNy/f19evHHjRgoTPUQikYGBgZmZmeLi4pMnTzKbKIBE0EUIYEujo6NiWPebN2/cbvd7772X7B7evHkj0pXYW2NjY1lZWVJ7iEQioVBI3knifD7fkydPlGtSm9bryZMnL1++FMcSiUROnTrFiQFgWwwgALAl5Q2AY2NjyhkKEqS8nVCSpK6urnA4nPjLvV7vX/7yl6+++urPf/6zSDmJ6+/vl0eSSZJUUVFRWlqabPmnp6eV75sOd0QCOBAIWAC2FPVcwq6uLuVEWYmoqalR3kXodrvHxsYSf/no6Kj8jr29vUm9tbKoWq02hSnX/X5/Z2encs3OnyME4IggYAHYUlNTk9VqlRcDgcDw8HBSe9BqtVGPyklqck6/3y//rJwiIRHKOb1Onz6dwu2Q4+PjytLm5uYyLwOABBGwAGxJo9Fcv35deeddCuPcy8rK6urqxM86nW4nzxNMSlVV1SeffHL69On33nsvtWCkfLx0bFUAQBwMcgcQT05OzrVr177//vtQKFRQUNDU1JTCTq5du1ZRUbG2tnbs2LHUJtZKXDAYfPLkyfT0dEFBQUdHRwrjrmTV1dUjIyPT09MajaajoyOqwxQA4mCaBgDbCwQCa2trFotlbW1tYmLCbDanNgvU0tLSo0ePvF5vfX19IpNaDQ8Py0+nyc7O/ud//udtX/Lw4cPBwUHxc1NT0+XLl1Mo5+zs7OLiYmlpaX5+/srKitFoTG2aUwBHFi1YALan1+vz8vJWVlb+67/+KxAISJLU0tISNbgqET/88MPCwoIkSQsLCyaTSe463Ep9ff3Y2NjU1JTBYEjk7RYWFoaGhuTFxcXFFA62r6+vu7tbkiStVvvxxx+XlJRwAgBIFgELQKLEM2fEzwMDA+Xl5TabLak9iHQlPH782GazxR/VpNPpPvroI5/PZzAYEpnh8+HDh5FIRF6sqKhI9hgXFhbk2bPC4bDdbidgAUgBg9wBJCqqm+z+/fvKiaYSoUw86+vricy8sLq6+vr1a4fDoUxOm1paWnK5XPJidnZ2W1tbUsULBoPff/+9cqYuegYBpIaABSBRDQ0NykmtvF5vspN/nj9/XtkQpezO29Ty8vJf//rXhw8f/uMf/+jq6oq/cdQdjufPn0/2nsdXr14tLy/Li1lZWSdPnuRzB5ACAhaAROl0uuvXrysf2JxsC1Z+fn5zc7O8uO2sBw6HQ+6U3HYeebPZfOrUKRHgWlpalPNgJSjqpp+rV6/SggUgNYzBApCEgoKCCxcuPHz4UJIkjUZTX1+f7B7Onj07Nzc3Nzen0+nOnz8ff+NgMLjpz7GWlpbC4fDZs2dPnDgRiURSe+xgbW1tX1+feKOTJ0+mMIQLAAQCFoDkNDc3FxQULCwslJeX5+Xlra2tZWRkJN7So9frf/nLX66urppMJp1O53a7s7OzDQbDTop09+5d8QSe2trad999N4U9BAIBn89nsVg+++wzp9OZk5OT2jwUACAQsID04na7V1dXfT5fZmamxWLJyclJw0KWlJSUlJSEQqGvvvpqenpaq9WeO3cukXmtZDk5OT6f74svvnC73Tqd7sqVK9tO2bAVu90uP9/w9evXp0+fzsvLS2oPY2NjnZ2dYibVjz/+WNmJCQCpIWABaSEUCg0MDAwODkY9TTk/P//EiRP19fWJTFKwxyYmJqanpyVJCofD3d3dRUVFSc1o8OrVK7fbLY79xx9/LC8vz8zMjNrGYrEoqyJ2J36/X8xZJdv2ZsMoKysr9+7dC4VCkiQtLi7a7fakkiIAbIpB7sD+m5+f//Of//z48eOodCVJktvtvnfv3t/+9reknpG8N0QoESKRyA8//CAPSE/25YFAQJ59Sqmmpqa1tTUzM7O4uPjq1auxG7x48UI50L6iomLTHLaVcDj8/fffJz7S68ARd3r29fVF3Y6w1XoAatH98Y9/pBaAfTQ/P//VV1/Fv86tr6+PjY3V1tam1cOGzWbz69ev/X6/WPT7/aFQKPGhS7m5uUNDQ/KkU4uLi8eOHYtqxNJoNJWVlSdPnmxqasrKyordyYsXL+RUqtVqb968mdTw9oGBAeXNiQaD4cqVK3tcyZFIZHV1dWlpaX19PRKJ7HA4mlIoFPqv//qvsbGxycnJ169f22w2MVRuZWXliy++GB8fn5ycfPPmTUtLC19DQHV0EQL7KRAI3LlzJ5GGn/X19e++++4Xv/hF+vQV6vX669ev//3vf5d75ZQTtW8rKyvr1KlTT58+ldeIJzRHbTY9PT0+Pp6VldXS0hIbfaxW68zMjPj55MmTyi7FREQ9S+fSpUubxrhd4vF4Xrx48ebNG2W8zs3Nra2tPXHixM6T1sLCwurqqvh5bW3t73//+yeffCJJ0t///vf19XWxfmVlha8hsBsIWMB+evHihXypkyRJo9E0NzfX1dVlZmaurq4ODQ3Jw7clSXK5XHa7vaGhIX3KX1JScurUqefPn4vF0tLSpF5+4sSJV69eydf4wsLCqA3m5ua+/vprEeDm5uY++OCDqA3OnDmj1Wrn5uZESZItf2lpqdyCVVdXV1tbu2dV9/Lly6dPnypnjRdWVlaeP38+NDR05cqVZJ9EFMVsNms0Gjn+rq+vf/nll9Lb032l4dg+4HCgixDYN2LckjzoR6PR3Lx5s6WlRUxbkJOTU1NTYzAYJicn5Zf4fL7Gxsa0OorS0lKj0ZiRkdHY2NjW1pbUBVur1VZWVq6trRmNxvb29mPHjkVtYLfbp6amxM+rq6unT5+Wq25wcHBoaCgQCIibAEpLS1PICoWFhVlZWTqdrqam5ty5c8o5VHfVw4cPX7x4EWc8fjAYHBsbM5vNsaEzcXq9PjMz0+l0KncbNcjs0qVLRUVFfBkB1dGCBeyb+fl5Zd9Qc3Nz7ACm1tZWp9MphwyXy+X3+1UcprNzGo2mtbVV3Hk3PDzc19en0+k2TUubys3Nff/99yVJCoVC/f39gUCgpqZG7ulTNvAof378+HFfX5/00/Tuybbqzc7Odnd3e73ehoaG06dPNzU17WWNDQ8PDw4ObrtZJBJ58OBBfn7+TgLQ8ePHJUn68ccfN/3tpUuXxAYAVMddhMC+kcfHCFv1TynXRyKR2DsN08Ty8vKDBw+Wl5cXFxe///77qOFN27p79+6jR4+ePXv217/+VflAwFiLi4v9/f3y4sTERFJvtL6+fufOnbm5udXV1WfPnikbCPeA3+9//Pixck1WVta5c+d+8YtffPTRRydPnlQ+PzEcDm/7BMZtHT9+XG75Uzp79izpCtg9BCxg38j33wmxs0AJUbfFRb0qfShTUSgU+uGHH5QTMcQXCoUcDof8s5wqlL1+8s8PHz5Udq7FjouP7969ez6fb9Ni7wHlfZeSJBUXF3/22WdtbW2lpaUVFRXnz5//9a9/rTwTXC5XUrcOxHK73Zs+VLu/v1/MQwZgNxCwgH0TlZy2utotLS0pF7fKYfuutLRUeURut7unpyfB12q1WuXte5OTkyJvKXvHiouLJUmamZmZnZ2VV2ZnZyc1L+jQ0JCyyUqn01VVVe1lLck5Uhz1jRs3op4ylJeXd/ny5a1ekiy3273VJCBer/err74iYwG7hIAF7Juo8cvKbi9ZMBhUNj/o9fr0fHiO9NMkUso1ylsg49NoNGfPnlWuefbsmSRJlZWVly9fLisra2hoeO+996S3pyeVJOn8+fPKPrVtRRXp/Pnze1yfygaz8vJys9kcu43NZlMOs0u5jS0QCMSfYs3r9X799dd8E4HdQMAC9k1OTo6ye2t6evrHH39UDuUOBALfffedctBVZWXlnt3plgKbzaYc1pNUdmloaBBtVIIcC5qamj7++OOrV69mZ2dLklRWViZXWk1NTU1NTbJ1rqzMvX/soLJ3cqs5tzQajTJ4KV+SlMXFRWW60mg0169fv379urLjVTllAwAVcRchsJ9OnDjR2dkpL4oOrOrq6qysrNXV1dHR0aiL64kTJ5J9C6/Xq9frdTpdgut36MKFC4FAYGJiIi8v79KlS0m99tKlS1988YVoo9rqxkCtVvvLX/5ycnJSr9cnO+2WJEnvvPPO+vq6y+UqKSnZ9Nk7u81kMsljsKLucpCFw2Hlr5Kam17JYrFotVoR2UV3pDyxVmdnpxjHpvoJAEDQ8M8XYH/dvn07wfvgWltbL1y4kPieQ6HQt99+OzU1pdPpLl68KE+g5ff7v/vuO7H+ypUrdXV1u3RoKysrot/z+PHjCT4icHl5eWJiIicnJ3aOze7u7oGBgYyMjIsXLyZbZo/H09/fHwwGm5qa9nfapzt37shjqjQazWeffZaXlxe1jd1u/+GHH+TFs2fPpjCHqjA5Odnb2ytJ0qlTp8rLy7ddD0AtBCxgn/n9/m+++WZubi7+ZtXV1e+9915Sc2m+evXq3r178qKY9Cjq7YxG47/+67/uxnGFw+E//elPYp56g8Hw61//OvEew0gk0t3d7XA4LBZLR0dHbm7u6OionDkyMjL+9V//NfGmF7/f/9e//lX0tGZkZPzhD39IuU1o56I+lLy8vI8++kj0fgoul+vrr79WPj3pt7/9bVJPsAaQDpjJHdjvL6FOV1dX5/P5trobX6fTnTlzpqOjI9mZyl0ul7JtzOl06vX6J0+eRIW5U6dO7cbzUtxu98uXL8XPoVBofn6+oaEhwTd69erV06dP/X7/ysrK7OxsTU3NnTt35CnIw+Fwc3Nz4o9k7uzsdLlc8mtLSkqSfWShinJzc0dGRuRj8Xq9w8PDXq83EAgsLCy8fPny0aNHyoH8ZWVlJ0+e5GsCHDiMwQLS4HuYkXHp0qWWlpbh4WGn0+nxeMLhsFarzcvLE8PGU3sCcU1NTW9v79ramrymu7s7apvW1tZdehqd2WzW6/VyS4zL5ert7U2wq0s5d8DCwsLdu3eVbe3l5eWJV8jr16+Vdw5qNJrYLrm9pNfrL168ePfuXXlNIBAQs9JvdWLwBQEOIroIgXSk1vNwVlZW/v73vyufJ610/PjxXb1+R3WHGQyGf/u3f0vkhVNTU8rpA5RPLNZqtb/5zW8SD0l//etflXPKnzlzZtNpzffY8+fPxTwUcUQNSwdwsBCwgENuZWXl66+/jn3AzsmTJ8+dO7eTPU9MTLx8+TL+JAIej0e+aU60ySW489XVVeU4JJnJZEqqPW95eVnuccvIyMjNzU3whRkZGQ0NDbv3mMKRkZHu7u6t5uXPycm5du1aSUkJJzBwQNFFCBxyBoNh0/HgUROIJ2tjY+POnTvKWbu2FQ6Hk31AYSyv1xtn5sz4gsFgUgVwuVwWiyWFySAS0djYeOzYsf7+/vHxceVk/Varta6urqmpKZ0nPAOwLQIWcJiJx6FsOhX4kydPJElqa2tLbc/z8/NJpasDanZ2dpcCliRJRqPxzJkzZ86cCQQC6+vrGo0mOzubiamAw4GABRxafr8//sPmnjx5otPpknqWn+wopKs9O0y9Xr+PNzYC2A0ELOBgUA70TtDY2FhUumpubp6YmFDOEv7s2bOWlpad30hYaZAyD0XLSzgijXoPw4EA2F8ELCCtKaOP/HOySUsQE4Kvra198803ykE/qmjL1pQZpEPAH5FGvZHDcCQA9hWDKIH0tVXDUoINTrW1tfJzkc+dOyfmoMrOzv7kk0/k9WfOnNmlebAA4CijBQtIU/FzTyI9hnq9/te//rXb7Y6a2sBkMm26HgCgFgIWkI4SaVVKJGNpNBq5sSqR9QAAVdBFCAAAoDICFgAAgMoIWAAAACpjDBYAFSwGpVBEWglJB3f6UY0k5TCJOgCVELAAqKBrlbmjAOBnBCwgHUUikW1vJExtulEcboFAoLe3d2Vlpba29tixY1QIsF8IWECaip+x9j1dmc3mo/Ap5OTkHKwCd3Z2vnnzRpKksbGxDz/8sKKigq8SsC8Y5A6kHYfD8fz585mZma1SVDq0XRUWFtbV1R3uD6KkpKS6uvoAFdjn8zkcDnnRbrfzbQL2Cy1YQHrp6+vr7u4WP9+6dauysjJti3r9+vWzZ8/6/X5Jkp49eyZf2nVS5KLWc4Dq/GU4a1n6/+Pbi4qKrly5IklSRkZGTk7OwXqO0NTUlDJ8T0xMJNLXDGA3ELCA9NLf36/8OZ0DlqToKDQajfJKrSQdk3wHqM5HJJP0U8DKyMg4uHPcT0xMKBd9Pt/8/HxxcTFfK2Dv0UUIpBG32722tiYvzszMBINBqgUJigpYkiRNTk5SLcC+IGABaSTqAhkKhWZmZqgWJGJhYWFjYyP+GQVgz9BFCKSR2MvhxMREmvcSYluRSGRoaGh0dHRjYyM/P7+trc1qte7BySNJ0tzcnM/nU3bgAtgbtGAB6SIYDM7OzkatdDqd1MxBd//+/YcPH7pcrtXVVYfD8eWXXyrv9VPLpgErEolMTU3xEQB7j4AFpIupqalwOPpJM6urq6urqwfvYDSaA/XfLtbE7Ozsq1evlGsikciPP/6o7lwbfr/f5XJt+it6CYF9QRchkC62uhA6nc6WlpbdeEePx7O+vp6bm2symVTcrUajMRUVHaCa17ojkn+3di43IGVlZR0/fvzZs2eSJK2vr6+srFgsFhVPnq0S28TERCgU0ul4ziKwpwhYQLrY6oavyclJ1QPW2tpaZ2fn9PS0JEkajaaxsbGjo4Nr8G6QazUUCnk8P08PptXutANB3AMxOTk5OTnpdruVv6qpqRkbGxM/b2xs/O///b9LS0srKysrKipUTHUA4iBgAWlheXl5q67AqakpdVsgwuHw7du35UtyJBIZHh6ORCJigk2oq7Ky8smTJ5Ik+Xy+kZERsdJisaT8EB632z01NTUxMTEzMxMKhWI3sFgsx48flwOWJEnBYHBiYkI0kZrN5vLy8srKyrKyMga/A7uHgAXsJ6/XOzU1JRohlOtLS0vlCRpCodDnn39eWVlZXl5eVlam1+t3+KYOhyOqwUOSpJGRkXfeeUfdvkJIklRQUHD69Onnz5/La/R6/dWrV5Pdz9ra2osXL5xOp3KmtE1VV1eXlJSYTCav1xv7W4/HMzIyMjIyotFoiouL6+rqmpub+ZgA1RGwgL0WDoddLpcIVfPz87Eb6HS6c+fO/e1vf5PXrKysDAwMDAwMaLXakpIS0QJRUFCQ2lNQVlZWxA9ms/njjz/+v//3/8rrCVi74cyZM1arVZ6moaWlJdnmq0gk8vXXXy8vL8ffTKvVVldXt7W1abXaGzduPHjwIM5LIpGIy+VyuVwELGA3ELCAPRIOh+12u8PhmJ6eDgQCcbYsKysrLi42m83KITvyTqanp6enp58+fWoymSoqKmpqamw2W1Ilyc7OFj94PB5ljMvKyuJj2iWVlZU7mc9sfX09frrKyMhoa2trbW2VGzhLS0t/97vfLS4uPn78mPncgb1HwAL2yIMHD6Ju19+U2Ww+f/68JEmXL1/+/vvvfb4tH+rn9XpHR0dHR0fPnTt38uTJxEtis9mysrLW19fFTsTKqqoq+cGCSDeZmZnZ2dlxOgeDweCzZ88GBgbq6urOnTun1WoXFxcfPXo0OzsbO/cHgD3APFjAHhkdHY33VdRqW1paPv3003/6p3/Ky8uTJKmiouJ//I//8dFHH9XU1MTfs91uT6oker3+1q1byjhVVlZ27do1PqO0pdVqb926ZbPZ4t/r4PV6+/v7X758GYlE7ty5Mz09HT9dmc3m06dPU73AbqAFC9gjOTk5cXp5wuHwwMCAy+Wqra1taWnRarWBQODFixcOh2NpaWnbPSdbmIKCgt///vfT09MbGxsWi6W4uJgPKM3l5+d/8MEHoVBodnZWDOBbXFzcdMuxsbGysrLY/mUhIyOjrKysoqKCKRuAXUXAAvbItWvXHjx4sNVFUZifn5+fn/f7/WfOnOns7Hzz5s22uy0rK7t48WIK5dFqtRUVFXwuB4tOpysvLy8vLz937tzGxsbkT5Q3DC4uLsrzQcgKCwtFqCopKdn5FFwAtkXAAvZIcXHxb37zG4/HI66IU1NTfv/m04e/evWqtbU1zuPqsrKyKioqysvLKyoquO/vyMrMzKyvr6+vr49EIoODg11dXcpTSP7ZaDT+7ne/4zwB9hgBC9hTZrO5qampqakpEonMzc2JsDU3N6d8zsna2lp/f3/Uk090Ol1JSYlohCgoKKAmIdNoNLW1tcqApTx5SOHAviBgAftDo9FYrVar1dre3i7m+H78+LH825cvXyo3fv/99ysqKjIy+MJicyaTqbi4eG5uLvZXdAQD+4KeeGD/GY3GlpYW5Q1iykeg5OfnHzt2jHSF+LaaZ2sn828BSBkBC0gLYvDypr+iBQKJ2PQ8KSwszMzMpHKAvUfAAtLFVkGqqqqKysG2iouLYx/eTPMVsF8IWEC62PRamJGRUVJSIklSao8dxNGh0WhiMzrNn8B+IWAB6SI3Nzd2ytDy8nJmLUKCouKUwWCwWq1UC7Av+MMNpJHY3kC6eBAlTltm1NlCOgf2Ed89II3EduiIS6a4ptJLiPjnQGZmpvJWidraWmoM2C/c+A2kkbKyMp1OJ8/RYLFYlI9kBrZ1/fr1J0+erK6u1tTUVFdXUyHAfiFgAen0hczIqKyslB9ByAUSycrMzLx69Sr1AOw7AhaQXjo6OgKBwMLCQnl5+alTp6S3e4U0Gk3UI3RwdMhnAqcBkP4IWEB6yc7O/uijj6gHADjQGOQOAACgMlqwgLQWe9dY+ncPBSLSl+6D1IG1GDiQJwa9hEA6I2AB6Sj+3fjyb/f+Eqt8x6h3V0655AomdCAp1Ilah/zWfjSSVvPzu4TD4U0Lv7/TZDBJB3CwELCAdJHCFVT5km2Th7zBViEpkZ+3otPp9mZOS7Vyxlb70el0wWAwqdcqx55vus2mG+y8qOomTgDqImAB+28noUFcX+WrrGh9ic1Su30Ztlqtdrv9EHwWRUVFCdb5VouJf9xR88cqFzUaTYJnRVIhG8CeIWAB+0++LsZeU5X5KRKJRMWpZNuZdo/NZvP5fFNTU3L/2oGj0WiKiopaWlr27OOO+sg2HW8nxUSuONP672PfMYDo7+PGxga1AOw7ZXiKSlHbvpDaOzSSasuMDV4CpwSQDmjBAvZBJMZWW256xeUKeohPjDif+6Ybx7aHaRSkt28+ALBnCFjAXhApKhwOx49Tm76Q28eO5gkj/xznBNj0XIo9x+S8pdVqOZ2AvUHAAnZROBxOIVTFR/PVUSM+8a3G5yW4B7FxKBSSkxYtW8CuImABuyIUColoRVUgrciNqdJPk2vQpgXsBv4FA6gvGAyGQqFdmRITUE8oFNp20i8AqSFgAepTPRJx+z12OPnWnp2rAAQCFqC+jIwMdQe4cBXEbtBoNBkZDBQBdgVfLUB94rolRrqoMhKLewmhPA12eEYxzh3YAwQsYLdoNBqdTqfT6VKeoyEK7VjYydnITA3AXiJgAbtOvrCJRblNK+q5gYDqZ13UpKMA9gwBC9hrctLS6XTS288ZjHpaDrCtqOfkSMk8KBrA7iFgAftsq2f3xj6aUH7MHPHryJ4hmz7+GUAaImABaWqr4CUok1bU0+hiH06HdP6IYz/r2CwF4MAhYAEHUuJX3zipK/5KJPtxRP0cfyXJCTjcCFjAIZdyQ0j81LXVY4YT2SyRF+7weFPYbNMXxl9JSAKwFQIWgM1t2gADAEgEs8wBAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKCFgAAAAqI2ABAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKCFgAAAAqI2ABAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKMqgCHAhut1uv15vN5gNU5m+//dZoNJ45c+ZgFTttdXZ22u32+vr6a9euyWfFkydPioqK2tvbt1qT8nv5fL6LFy8e8c+OegBSRsBCWhsYGHj9+rXL5ZLXWK3W48eP19fXp3/hnU6nJElFRUUtLS18lDtnt9vF/+WA5ff7nU6n0+msrq7Oz8/fdM1O3mvnQe1w1Dn1AKSAgIU05ff7b9++rYxWgsvlcrlcQ0NDt27dMhgMVNQe8Hg8/f39OTk5+5sUOzo6JicnKyoqNj1btl2Tgvn5eT596gFIDQELaaqnp0ekq/r6+qamppKSEr/fPzMzMzw87HQ6XS6X3W6nZWhvOByO/v5+SZL2t8JbWlr4xAEcFAQspCO/3y+u6MoBNwaDwWaz2Wy2gYGBrq4uBoUAANIWAQvpyO12ix+Kiopif9vS0mKz2aICltvtnp6enpycFIu5ubnV1dUlJSXKDcbHxwsLC202W+w+HQ7HwsKCcuCO3++32+3z8/M+n0+UpLy8XLlDJbvdPjU1JW/Z0NCQeP6bnZ2dmpoSvTBGo7GoqKi+vl7u/Uy22NvuUBgYGJAkSayfnZ0dHx9fWVmJLbyoBLlWxaskSTKbzcry2O32hYUFsQdJkioqKmLfUblDKbHGMHHscrU7HI7p6emojzU1iRdY1OdW9RNbWrk3raKiIuos3cmxb1r+1tbW2JIMDAysrq4qf9XT02M0GsUBut3ukZERcSyx35FtT9RE6iGRL45cJEmS+vv75+fnjUbjyZMnladxUl9AIA0RsJCO5Eud+NsaK+ov+6NHj0SLl1J/f39ra+uFCxfE4vT0dE9PjyRJf/jDH6Je7vF47ty5I0mS0WgUf+LdbvdXX33l9XrlbZxOZ09PT3t7e9Ro39ixYmJLueEtvtiS2+32wcHBGzduiJIkVexEdih0dXXJNSz2Lxd+cHDw448/Fhvb7XZ5S+WrJEn693//d2mLoXJOp/P58+fvv/9+7OXQ4XCInURFtE09ePDA5XJNTk5++umnkiSJ3uGVlZWbN2+mfGolW2DRXLpV/cj77Onpiap2p9PZ1dXV0dEhx6mdHHuUzs5OSZI2HRUn3kL5K/nzNRgM4oVbfUfiSKQeEv/iyEVS3sLi8/nkTzbxLyCQtghYSEf5+fkWi2V5eVn8IY7fIDQwMCCubVVVVRUVFYWFhQsLC+IPt3Jots1mE1eIV69eRf2Ndjgc4gdx2XO73Z9//rkkSVarta2tzWg0SpI0Pj7e398v/uUtX7qUV+uqqqqampqcnJyFhYXBwcGoK9mmxLwDkiR1dHQUFhZKkrS6uvrixYvl5eWvvvrq97//vegVTbDYCe5QuYfnz597vV6LxdLc3CxJ0uTkpNPp9Hq98sZlZWViaLm4I7Kjo0O8UN5Pf3+/y+UymUznz5/PyckR7zg2NuZ0Ont7e2OTUGlpqfhhYWFBLrbf7//b3/62vLysjCOSJImK3XRUe8qSKvDc3JzT6dy0fv7lX/5F3qyrq0tUe9Q5sLy8LD47cVD7e+ziG6H8jogSiu9O/IyVYD0k/sURRAEsFktubu7KyorYPoX9AOmJgIU0de7cOdE809PT09PTY7FYKisrRU9ZVEpYXV2VJEn5D/GSkpL6+npx3RocHBR/js1mc319vd1uf/36dVRSGRwcFHsQMe67776T3h7+JfaZk5PT1dXV1dUld/3Y7XZxIVReHcW7b3oLpJLdbhdX5d/+9rdyM0BJSYnNZvvP//xPr9fb09Nz4cKFxIud4A6Ve/B6vcomgZaWFtEA5vV6HQ5HfX19fn6+2JUIWLEXNlGG06dPyxNniMN/9OiRSHhRzGaz1WoVbTPy+9rt9uXlZUmSurq65K662dlZ8dtN95OypArs9XqV55WyfsSMXMpqjz0HRPCST5j9PXaXyxX7HRFnaX9/f2NjY5xZLRKph6S+OMLy8rJyY/nGz2T3A6QnZnJHmrLZbL/4xS8sFotYFP/U7uzs/F//6389evRIeRN+e3v7tWvXoqKDwWAQ/9oWVy+hurparJEvYJIkud1usY34rcPhEItnzpyJKpJ8IZGbjl6/fi1JktVqjUoeBoPh3XffjX+AQ0NDkiS1trZGXdjkko+OjiZe7KR2KLNarVGhrbW1VfyQ1DQHsbfxX7hwYau5ykSrjDJ9ymO8lHW7sLAgnwmqn10JFthkMm1bP6Laq6qqYs+Bjo4Ok8kkSdKrV6/2/dgtFkvsd0Q+S8fHx+O8NpF6SOqLI1NuLMJlavsB0hAtWEhfJSUlv/vd7+TR66IRRZKk/v7+ubk5eR4sg8Eg/+V1u91+v19cn+RL1+zsrBhbY7PZRM/j+Pi4PNpmZGREkiSLxSLWeDwesbi2tra2thZVJNECIV+exZWytrY2tvDb/gtbvDYnJ0cZmwTRJ+L1et1ud35+fiLFTmqHUes3LbZoF9xWXV1df3+/3W6fm5urra0tLCwsLS2NPz9ZeXm56PkVn4uYGlSSpI6Ojq6urqmpKfFpikquqqpS96RKqsDFxcVRv4qtH1HtNTU1sS83GAzi7eQTZh+PPTc3d9OztKqqyul0xp/pKpF6SOqLI6+M/ZqksB8gPRGwkO5EL5VoHrDb7UNDQ2KuUWWHl7g3Knace6zm5uaurq7R0VH5taJdR7TxSD9d25aXl7/88sutdiKG3su3OqbQjyO/VjlwOJbcPLBtsZPd4bbkO+zia29vX1lZcTqd8oA56aehM1u1vsiJcGFhoaSkRLRG1NfXi9Fm8kTtExMTktoDsFIrcJz6katdDOeKJdbL/zbY32OPY6u7SRI/TxL/4shi831q+wHSEwELB4m4FIkRRRMTEyJt2O12MaLcYrGINgmj0WgwGKanp2PThhgZI8YY2Ww2u90u7lSS28DEFVEez7spkaiys7PForhYJnUg8mtbW1u3ujZLkiS3Nm1b7GR3qBaDwXDz5k25lXFubs7r9bpcrjt37kSN2o76FMQd+JIkTU1NSZJUXl4uD1FyOBwFBQXiAMvKytKhwNt+jvHJPd37e+xxbJp1kpL4F2dv9gPsOwIW0pTcrxfFYDAUFxeLFgix5sWLF5IkWa3WqIfnTE9Pb/ry1tbW/v7+8fFxm80mrnCtra3yC8WVxufzbXutlV+yaW9a/LYig8FgMpm8Xm+Cz5/ZttjJ7lBdylZGh8PR29vrcrm6urq2KklRUZHdbp+YmJCnhhKtR7W1tS6Xa3p6WtSexWJRPRGmVuBtP8epqalNT1cxSq+4uHg3jj3Bblxhq1Yf0QS184CV+Bdnb/YD7DsGuSMdDQwMfPnll/K0lkp+v19cEqxWqyRJHo9HJK3a2tqoYSLK4cNKYlS43W73eDziCiePE5d+utp5vd5N3312dlY5a5RoQBodHRUDR5TEnuOoq6uTJGlwcHDTKPbo0SO5+ymRYqewQ1XEHqbNZjt+/Lj4ObZaoipZvFy+e0602YyOjoroUFlZmSYFTuRzjH2tw+EQI7TKy8vVPXbRJCZ6EqO+OFu9xOVyxQ7Ok+9hVJYwNUl9cfZgP8C+I2AhfXV1dXV2diqvCh6Pp6urS05UkmKwbdS410ePHskDX6KUlJSI69P3338vvT1OXOxQ3CHV1dUV9Sfe4XD84x//6OnpkYvU1NQkSZLX6/3+++/llX6/P2pWxk2Jd1leXr59+7by2uz3+zs7O/v7+588eZJ4sVPYYeLk5CqnE1Ezs7OznZ2d3377bVS2EA1sJpNpq5H+ZrNZHIuYNEG+uov5z7xer1ivek9QygWO/zmKRqxvvvlGea7a7fb79+9LkmS1WpX3J6py7CJ+LS8vy3fUJnLW/eMf/1DmS7vd3t3dLc6lrW75TFxSXxy19jMwMPAf//Eficw5B+w9ugiRjurr68W8iPIkQ+IaJm+gnBlB9J3Z7faVlZWKigq/3z8xMbG8vCzWb7p/MWZctC7EDvVob2+fm5sTfUbPnz8X/TsrKysi2FmtVjnZlJSUiPu/XC7Xl19+KaZMFMEuzrsLZrP52rVrnZ2dLpfrT3/6k9VqFZ0jci4U6S3xYqewwwTZbDZR/52dnWNjY2Lcks1my8/PN5lMTqfT6XTKbydX1OnTp+Pss7a2tqenR2ypHF0u1ovPWvUJGnZS4Dif4/nz5zs7O8W4bHEOiCoS5+3ly5dVP/bW1tbR0VGv19vf3688zeKcdVardWVlpbOzs7u7u7i4WFnCGzduqFK9iX9x1NqPCKNzc3P8zUQa0v3xj3+kFpB256VO19jYaDQaV1dXxdiRYDAofmWxWNrb25UXLavVGgqF5ubm1tbWZmZm5ubmrFbr1atXKyoqRkdHg8HgiRMnMjMzlfu3WCwjIyPBYNBkMl25ckWn02367vPz816vd2VlZWVlxefzmUymd95559y5c8rti4uLxbzYPp/P5/OJ7suOjo729vb5+fmVlZXKykrlEBylgoKC6urqtbW1lZUV8X/x8qqqKlH+qO3jFzupHYqytbS0xJYt9lc6nS4zM3N2djYYDK6srASDwdbW1traWp1OJ6YnEJUvV5T4jOKPodFqtWJ2qNbW1mPHjsnrTSaTPLNUY2NjVMHm5uaqqqqU3WciT7S3tysnl49ao/xkEyxwUvWjrHZxDojTtbW19f33349tFUvh2KMYDIbKysrFxUV5IgNxcra3t/v9/rm5OeVZJ/rUCgoKPvnkE7fbvbi4KJewqqrq+vXrcQZ7JXueJPjFibPbxPfjdrufP38uPuutvmLAPtJsbGxQC0hnHo9HvooYDIatLgZ+v1+MMcrOzo56wm6ch/hu+09qMbFW/LeO2jI/Pz/+RFBxCp/IyxMpdlI7TLaQm1aF3GuzbUUpd7i2tha78Vbr1ZVCgZP6HON/RmodeyJn3X/8x39IklRVVSUeBCR/oaK+KepK/IuT8n5El6jFYvnd737H30mkIQIWABxmUQHr0Pjiiy9cLtcvfvGLZCdJAfYGg9wBAAeMx+NxuVzt7e2kK6QtBrkDAA4Ys9n8wQcflJaWUhVIW7RgAcBhJp5puJcP3tkbNptNlcGFwC5hDBYAAIDKaMECAABQGQELAABAZQQsAAAAlRGwAAAAVEbAAgAAUBkBCwAAQGUELAAAAJURsAAAAFRGwAIAAFAZAQsAAEBlPOwZwCZmZ2f/8Y9/SJL0/vvvl5SUSJLkdrufPHlSVFTU3t6+N2Xo7Oy02+319fXXrl1Lz1rq7Oz0+XwXL140m83p/Gk6HI7h4eGKioqWlpb0P/f2/kwDdgMtWAA2sbCw4PV6vV7vwsKCWOP3+51OZ09Pj9vt3psy2O12+f/pyW63O53OV69epfmn6fF4nE5nV1eX3+9P/3Nv7880YDfQggVgEzabbX5+XvwQ9as9u0h3dHRMTk5WVFTsb1XY7fapqamTJ0/m5+dvuoGoqAPB7XaL9sgDIbUzzePx9Pf35+TkHIjmOhxiBCwAmzCbzfveMdfS0pIO18jOzk5JkoqKirYKWEgrDoejv79fnD/UBvYRXYQAAAAqowULibLb7QsLCysrK2KxoqKivr7eYDBEbeb3+x0Ox9TUlM/nkyQpNze3rKwstptJ5na7x8fHCwsLN93G4XAsLCxUV1crGw/ES+R+mYqKCpvNFjXKWHQTFBYW1tfXx77jyMjIpr+KfyBb7W16enpyclIs5ubmVldXR/XCzM7OTk1NlZeXl5SU+P1+u90utjcajeXl5fGLIRfGbrfPz8+LwhQVFYm9bVqf25ZH1I/D4Yizmd/vF80AcQYaDwwM+Hy+1tbWTU+D/v5+o9EY24qQ+KscDsf09PSm5RdVKs4Bo9FYVFSkPBtFdUmJtWGI02nT+nQ4HB6PR/ws15UkSZue+bOzs+Pj4+ILUlRU1NDQsOnI9/gll6tIfhfRQSk+95qaGvlsEWe4eLutPuU451IiZ+C2RRUbiC+vw+EYHx/3+XyxQ+kTOeREbHtuKw9NrkZJksxms/LPSyLfpgQPDYiDgIXt+f3+27dvu1wu5Uqn0/n8+XP5FjNB3Hrm9XqVW/b391ut1nfffXfT68309HRPT48kSX/4wx9iQ9KdO3ckSTIajSJg+f3+np4eceFXlqSrq6ujo0P5t0/uJoi9eExPT2/1K+WB3L9/f3l5OWr90NDQrVu35GvDo0ePogojjre1tfXChQvymoWFhZ6ensHBwY8//vi7775T7lbEVuXGsdxu91dffaWsVTEEuL29PSr9JFgeu90uur2iNlPer+d2u8XnslWS8/v9z58/93q9fr8/tvziYzKZTFGX0qReNTw87HQ6V1ZWbt68Gf8w7Xb74ODgjRs3xHnicDi6urqkmCvrph48eOByuSYnJz/99NOoX4nTT65zp9MpL0ZdaAcGBsQ7yhuLjzuqV3HbkgvyrlZXV5XbO53OoaGhTz/9NPYT7O/vv3bt2rZhfXV1NerE3uoMTKSo4sQ2mUxXrlyR68rpdBYWFsrnTIKHvK1Ezm273a78FJQ///u//3tS36ZEDg2Ij4CF7fX397tcLpPJdP78+ZycHEmSVldXx8bGnE5nb2+vfPFzu91ffvmlJEkmk6m5ubm8vNzn84k043K5vvnmm1/+8pex/2ytr68Xfwf7+/uj/srLN2fJ18iuri7RMlFVVVVTU5OTk7OwsDA4OLi8vCx2osq/L+UDkSSptbW1sLBQkqSFhQVxILdv3xZX4oGBAfEXv6qqqqKiorCwcGFh4fXr1y6Xa9Mxtl6vV/xlb21tzcnJ8fl8g4ODXq83/oBct9v9+eefS5JktVrb2tqMRqMkSePj4/39/T09PcomogTL4/F4uru7Rc03NTWJ105NTQ0ODtrt9qampgSvHwaDobm5WUSi1tZWZTiWW7/q6uqiPnGDwVBXV9ff39/f39/e3h6VvUZHRzd9lZKYu0GSpI6ODvHRrK6uvnjxYnl5+auvvvr9739vMBhKS0vFxgsLC/LJ4/f7//a3vy0vL0dlcfEvh02H0nd0dEg/XadFrUadkMLc3JzT6bRYLM3NzZIkTU5OOp1O8XH/y7/8S1IlV+5WJFH5fcV57nK5enp6xLW/ubnZaDTKIay7u9tms8VvGeru7k7kDEyqqF6v9/Hjx6KKJElyOp3yb5M95K0keG6XlZWJGyNEFBYfnzjrkv02bXtowLYIWNje4OCgJEmnT5+W/31cUlJSX1//6NEj8UdT+O677yRJslgsH374oXy5tdls1dXVX3755fLyck9PT+w/lA0GQ2tra39//+joaNQV9/Xr15IkVVVVib3Z7Xb5j7X8d1CURASvrq6u2L7CFIgDMZlMyhaI+vr6xsbGr776yuVyud3u/Pz81dVVSZKU/4AWhRFX8cHBwdjMZDQalfusrq4WkWvTjZWFiZoLqqSkJCcnp6urS3nICZbH4XCIf75H7bC6uvrJkydJNSo0NDSIVi6HwxHVfCgfYOyrGhsbxcXS4XAoW1zkgrW2tm71jvI58Nvf/lYuaklJic1m+8///E+v1yvOMbPZbLVaRbuU3Cxht9tFy01XV5fcrjY7Oyt+qzyTZeKgRMCK0z0kIotc7S0tLaK5xev1inm8Ei951G6VjVL19fXyllarVdmSKk4G8Xbb/htDWYBNz8AUirq8vCxv7Pf7RcFS2M9WEjy38/PzxRuJgBVbFYl/m+IfGpAIBrkjUbH3ol+4cEH+6+9wOMTV68qVK1F/oUpKSsQ/Jfv7+ze971pchr1er3xhliTJ7XaLHdbU1Ig1Q0NDkiRVVVVF/d00GAwdHR0mk0lSNHqlTD6Q8+fPR6WN/Pz806dPt7e3i/Xt7e3Xrl2LukKIdh1JkmK7FyVJOnfunHKf+fn5dXV1W22sLMyZM2eifqWsefFDsuWJmmQoPz//5s2bSV0/zGaz+Je9iOCyqakpSZIsFsumjWH5+flWq1WSpLGxsdhXyXl6U+IcaG1tjfpo5MMUbWDSTy1Syn5t5SAqudLkWb627UmMw2QyRfXVyhlRPuETL7nMarUqA6i8pSRJbW1tyk8qkWF8wunTp7c9A1MoqnJjuWAp7GcrKXzXdvhtin9oQCJowcL2RJ+O3W6fm5urra0tLCwsLS2N+lsjxgJvdU212WyiGWDTaXhKSkpEe8PY2Jj8l258fFySJDEcR6wRF0s5bynJHU87n5FIHIjyfZWU2c5gMMjbuN1uv98vrtbyhXx2djbqYEWXhJLochXvGxss5FpdW1tbW1uL+q2oNPmQEyyP/Fl8/vnn9fX1RUVFZWVlKU9A0NTU5HQ6l5eX5YOVB5jLaSDW8ePHXS6X0+mUj9rj8YhXbfr5ysQ5kJOTI7c8RdWt1+sV7Yvl5eWidU0UTMxdKUlSR0dHV1fX1NSUqCtReyImpqy4uDjq6yB/lKLpJamSxzlb5DVRv5LffXJyMn4LVmxDXewZmEJRy8rKdvJhbVvDKXzXtvpqJ/htin9oQCIIWNhee3v7ysqKuI6Ki5b00yAG+d/94g9Tbm7upnuQrzcLCwub/h2MveKK/kHxz2tJ0dwiXw+iiPXKYcipEQdSXFycyMbihsTYsbcpWFtbiw1YojDLy8vymLBY4k6oxMsjJrgSY3HkThyTyVRXVxfVRZsIm81msViWl5fHx8fFJyu3AcRpE6qvrxcFkPsWxau2yrVR54By8HIs0Wgkn2bilBP7r6+vF/nSbreLTqKJiQlpiwFYqhB3+SVV8v0izsDUihqbBVU/5J1/15L9Nm11aECCCFjYnsFguHnzpnyP9NzcnNfrdblcd+7ckYdDbZV7Yne16Xr5ivvq1av29na5Mb+xsVFskJ2dncj+LRbLDg9WHEjs39lY8p1cFotFNOwZjUaDwTA9PR3/opJsYeTR05uS2yQSL4/IGWIKjLm5OZfLJUY6j46OJj7uWNbc3NzV1SUPWhcdQ/X19fEHw4kB8q9fvxbnj+hkjHOYynNAjNHeajPlsDlxN770U/9jeXm5PDzL4XAUFBSIUV+73UqRbMn3kVpFVfeQVfmuJfVtAnaOgIVEiQGkcntDb2+vy+Xq6uoSa8S/85xO56bjQOVWjTh/v06fPt3V1TU4ONje3j49PS1JksViUY5+MJlMXq93ampq0zYw0eIV2/K0addbHOJAXC5XnD47sf7FixeSJEUNN5YkSRReFaIwPp8vkbsjkyqP6HMRzUViTqzER0lHqa+vF/e72e12m80mOobKy8vjv0oMkBd3DEg/DaNpaGiI8xL5HEjwKShFRUV2u31iYkLutRSNarW1tS6Xa3p6WjSfKE+zXZJsyfeRWkVV95BV+a4l9W0Cdo5B7the7NN2bTbb8ePHxc8ic8j9QZu24ff29krbXcnEHsR1Wox+jfqHpuguHBwclOd+lDkcjqjruvxXeGZmRrmlmIcpzsHKB/Ls2bPY3z58+PC///u/PR6Px+MRmaC2tjYqUCoHU++QXCfylIlKs7Ozco9t4uVxu91Rw9vNZnNLS4to/JPHDCVODIATH00iPX3ym4qRT+Pj42K8Xfzh7VHnwKZdS48ePVIemvKMkhSzg4r2qtHRUXGwlZWVe/AlSqrk+0utoqq1H7W+a4l/mwBVELCwjdnZ2c7Ozm+//TYq1og+F5PJJC6KZrNZ3EglJumR/6R6PJ7Ozk6Rfs6dOxfnjcxms7j3SvQVSjGDeFpbW8W/ib/55hvlsFm73X7//n3p7buu5JmQuru75Y1nZ2dv374dNQ9qbDHEgdjt9kePHkUdiJjfyGAwyFEgalTso0ePdj4OLLZOurq6oq4KDofjH//4R09Pjzi6xMvz5MmTr776Kmpv8j2bCXb1RhGFXF5eFuFVHjkXnxjP/vr1a9E/GH94e9Qb3b59W3lC+v3+zs7O/v7+J0+eKGtPpEaxfzl85+fnWywWMTeBlECvkNjJ69evxcngdrtj7zVTt+T7S62iqrWfZL9rcgiT/2UozvbEv01xOByO//N//s+f//zn9AnESFt0EWIb+fn5JpNJTGNttVpFM/vKyoq4Hp8+fVresrW1dXJyUp4IsaqqyufzyffJt7a2bnsnfHV1tZg9SNpsEI/ZbD5//nxnZ6cYpmqxWHJzc8WAMEmSTCbT5cuXlRu3t7f39PR4vV7lmFbRuBLbJqfU3t4+Pz/vdDrFfJhiTgH5QK5duyb+govpu+x2+8rKSkVFhd/vn5iYWF5eFuvVqv/29nYxTKqrq+v58+eiD1Suf6vVKneYJlieiooKMfe9vDfpp5sDEml52pRojhLpU1KMnItPDLwTB5LgW4sR+iKy/+lPf5JPSPlCK0+dKtTW1vb09Ii3UJ5+Yv2mOT6WGGTmcrn+9re/GY1Gl8uVyMm8w5LvI7WKquIhJ/Vds9ls4l9inZ2dY2Nj4k+EmOAq8W/TVoaHh71er9frnZ6e5uHfiI+AhW0YDIZf/epXImooZxUSY0Wjpi349NNPBwYGxIgc+c+oxWI5d+5cIhekkpIS8RdZ2mIQT319fWFh4ZMnT8QtjfL8N62trbF3wLW3txuNRuUY2KqqqnfeeUeSpImJifjtWDdv3pQPRD7qqAMRDV2iWsQ2VVVVV65cyc7OHh0dFQ1dYkvRRmIymWL/fMf5VfxaNZlMyqlfEy9PS0uLwWAQs2krGwDq6+vPnDkjl1kepBznB6Xr16+L5yklNaRJDLyT3k7qMnFTatStqcpzQHlCVlVVtbW1RVWjPFlD1KMPq6urxfqqqqptB/XX19eLycHlLCgnSBErN70JMfZXiZd8q93GOVvilCSFMzDBom579ib1Ycliz7TEv2viK3P+/HnREC7OcPlJA4l/m7Y6NPHvE0nRrgZsRbOxsUEtIEFy+7nBYIh/ERVz1UiSlJ2dndRfIjEFtslkUj5jJJbf75eb6OP/o1Pectsyp3Yg8v6jNtiNSZ/lwsQ5lsTL4/F45NmA8vPzd1haj8fzpz/9SXp7nv0EXyildLlSngNxyu/3+9fW1mKra6v121b+zusqwZKnA7WKqsp+kvqubfvFT+TbtNWZoNfrCVjYFgELacTv94tnaMQ+xhhpTn7a8b/9278x4TUAMMgdaUR+Gt2mz7BDOhMDxuU79QDgiCNgIY2IOSqtViujRw8WeWJYkjEACAQspAu/3+/z+UwmU1tbG7VxsIhxVFVVVTt5ZDIAHCaMwQIAAFAZLVgAAAAqI2ABAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKCFgAAAAqI2ABAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKCFgAAAAqI2ABAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKCFgAAAAqI2ABAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKCFgAAAAqI2ABAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKCFgAAAAqI2ABAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKCFgAAAAqI2ABAACojIAFAACgMgIWAACAyghYAAAAKiNgAQAAqIyABQAAoDICFgAAgMoIWAAAACojYAEAAKiMgAUAAKAyAhYAAIDKCFgAAAAqI2ABAACo7P8B1Ga+DiQEXXsAAAAZdEVYdFNvZnR3YXJlAEFkb2JlIEltYWdlUmVhZHlxyWU8AAAAEnRFWHRFWElGOk9yaWVudGF0aW9uADGEWOzvAAAAAElFTkSuQmCC"

/***/ }

}]);