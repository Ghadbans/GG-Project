"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[2611],{

/***/ 22611
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ FleetFormView)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var _view_css__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(68525);
/* harmony import */ var _component_SidebarDash__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(13045);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(47767);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(97834);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(86531);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(50779);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(29571);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(2071);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(73896);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(11848);
/* harmony import */ var _mui_material_AppBar__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(89828);
/* harmony import */ var _mui_material_Toolbar__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(8532);
/* harmony import */ var _mui_material_Drawer__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(88248);
/* harmony import */ var _mui_material_List__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(49799);
/* harmony import */ var _mui_material_Divider__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(71543);
/* harmony import */ var _mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(62274);
/* harmony import */ var _mui_icons_material_ChevronLeft__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(8451);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(86701);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(71510);
/* harmony import */ var _utils_fleetUtils__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(95025);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(13561);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(32005);
/* harmony import */ var _component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(40301);
/* harmony import */ var _MessageAdminView__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(83818);
/* harmony import */ var _NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(95236);
/* harmony import */ var _mui_material_CssBaseline__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(14519);
/* harmony import */ var react_toastify__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(99571);
/* harmony import */ var react_toastify_dist_ReactToastify_css__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(12717);
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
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
var AppBar = (0,_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay)(_mui_material_AppBar__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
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
var Drawer = (0,_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .Ay)(_mui_material_Drawer__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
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
function FleetFormView() {
  var _user$data, _user$data2;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    sideBar = _useState2[0],
    setSideBar = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState4 = _slicedToArray(_useState3, 2),
    carMake = _useState4[0],
    setCarMake = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState6 = _slicedToArray(_useState5, 2),
    carModel = _useState6[0],
    setCarModel = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState8 = _slicedToArray(_useState7, 2),
    plateNumber = _useState8[0],
    setPlateNumber = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState0 = _slicedToArray(_useState9, 2),
    chassisNumber = _useState0[0],
    setChassisNumber = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState10 = _slicedToArray(_useState1, 2),
    vehicleColor = _useState10[0],
    setVehicleColor = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Running'),
    _useState12 = _slicedToArray(_useState11, 2),
    status = _useState12[0],
    setStatus = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState14 = _slicedToArray(_useState13, 2),
    branchId = _useState14[0],
    setBranchId = _useState14[1];
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState16 = _slicedToArray(_useState15, 2),
    branches = _useState16[0],
    setBranches = _useState16[1];
  var user = (0,react_redux__WEBPACK_IMPORTED_MODULE_26__/* .useSelector */ .d4)(_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_27__/* .selectCurrentUser */ .xu);
  var navigate = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_3__/* .useNavigate */ .Zp)();
  react__WEBPACK_IMPORTED_MODULE_0__.useEffect(() => {
    var fetchBranches = /*#__PURE__*/function () {
      var _ref3 = _asyncToGenerator(function* () {
        try {
          var _res$data;
          var res = yield axios__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/companyProfile"));
          if ((_res$data = res.data) !== null && _res$data !== void 0 && (_res$data = _res$data.data) !== null && _res$data !== void 0 && (_res$data = _res$data[0]) !== null && _res$data !== void 0 && _res$data.branches) {
            setBranches(res.data.data[0].branches);
            if (res.data.data[0].branches.length > 0) {
              setBranchId(localStorage.getItem('selectedBranch') || 'HQ');
            }
          }
        } catch (error) {
          console.error('Error fetching branches:', error);
        }
      });
      return function fetchBranches() {
        return _ref3.apply(this, arguments);
      };
    }();
    fetchBranches();
  }, []);
  var toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  var handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('expiration');
    navigate('/LoginSystem');
  };
  var handleSubmit = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(function* (e) {
      e.preventDefault();
      if (!carMake || !carModel || !plateNumber) {
        react_toastify__WEBPACK_IMPORTED_MODULE_32__/* .toast */ .oR.error('Make, Model, and Plate Number are required');
        return;
      }
      try {
        var res = yield axios__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/fleet"), {
          carMake,
          carModel,
          plateNumber,
          chassisNumber,
          vehicleColor,
          status,
          branchId: branchId || 'HQ'
        });
        react_toastify__WEBPACK_IMPORTED_MODULE_32__/* .toast */ .oR.success('Vehicle added successfully!');
        setTimeout(() => {
          navigate('/FleetViewAdmin');
        }, 1500);
      } catch (error) {
        var _error$response;
        react_toastify__WEBPACK_IMPORTED_MODULE_32__/* .toast */ .oR.error(((_error$response = error.response) === null || _error$response === void 0 || (_error$response = _error$response.data) === null || _error$response === void 0 ? void 0 : _error$response.message) || 'Error adding car');
      }
    });
    return function handleSubmit(_x) {
      return _ref4.apply(this, arguments);
    };
  }();
  var vehicleColorOptions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => _utils_fleetUtils__WEBPACK_IMPORTED_MODULE_25__/* .STANDARD_VEHICLE_COLORS */ .Os.map(c => c.name), []);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      backgroundColor: '#f9f9f9',
      height: '100vh',
      width: '100%',
      overflowX: 'hidden'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react_toastify__WEBPACK_IMPORTED_MODULE_32__/* .ToastContainer */ .N9, {
    position: "top-center",
    autoClose: 3000
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material_CssBaseline__WEBPACK_IMPORTED_MODULE_31__/* ["default"] */ .Ay, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(AppBar, {
    position: "absolute",
    open: sideBar,
    style: {
      backgroundColor: '#202a5a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material_Toolbar__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    sx: {
      pr: '24px'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    edge: "start",
    color: "inherit",
    onClick: toggleDrawer,
    sx: _objectSpread({
      marginRight: '36px'
    }, sideBar && {
      display: 'none'
    })
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    component: "h1",
    variant: "h6",
    color: "inherit",
    noWrap: true,
    sx: {
      flexGrow: 1
    }
  }, "Add New Vehicle"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_MessageAdminView__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, {
    name: user === null || user === void 0 || (_user$data = user.data) === null || _user$data === void 0 ? void 0 : _user$data.userName,
    role: user === null || user === void 0 || (_user$data2 = user.data) === null || _user$data2 === void 0 ? void 0 : _user$data2.role
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    color: "inherit",
    onClick: handleLogout
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    style: {
      color: 'white'
    }
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(Drawer, {
    variant: "permanent",
    open: sideBar,
    onMouseEnter: () => setSideBar(true),
    onMouseLeave: () => setSideBar(false)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material_Toolbar__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      px: [1]
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    onClick: toggleDrawer
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_ChevronLeft__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, null))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material_Divider__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material_List__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      height: '700px'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_SidebarDash__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A, null))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    component: "main",
    sx: {
      backgroundColor: theme => theme.palette.mode === 'light' ? theme.palette.grey[100] : theme.palette.grey[900],
      flexGrow: 1,
      height: '100vh',
      overflow: 'auto'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material_Toolbar__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    maxWidth: "lg",
    sx: {
      mt: 4,
      mb: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    component: "form",
    onSubmit: handleSubmit,
    sx: {
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    variant: "h5",
    sx: {
      mb: 3
    }
  }, "Vehicle Information"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '20px'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    label: "Vehicle Make",
    variant: "outlined",
    value: carMake,
    onChange: e => setCarMake(e.target.value),
    required: true,
    sx: {
      flex: '1 1 45%'
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    label: "Vehicle Model",
    variant: "outlined",
    value: carModel,
    onChange: e => setCarModel(e.target.value),
    required: true,
    sx: {
      flex: '1 1 45%'
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    label: "Plate Number",
    variant: "outlined",
    value: plateNumber,
    onChange: e => setPlateNumber(e.target.value),
    required: true,
    sx: {
      flex: '1 1 45%'
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    freeSolo: true,
    autoSelect: true,
    clearOnBlur: false,
    options: vehicleColorOptions,
    value: vehicleColor,
    onChange: (event, newValue) => {
      var val = typeof newValue === 'string' ? newValue : (newValue === null || newValue === void 0 ? void 0 : newValue.name) || '';
      setVehicleColor(val);
    },
    onInputChange: (event, newInputValue, reason) => {
      if (reason === 'input' || reason === 'clear') {
        setVehicleColor(newInputValue);
      }
    },
    renderOption: (props, option) => {
      var _resolveColorHex = (0,_utils_fleetUtils__WEBPACK_IMPORTED_MODULE_25__/* .resolveColorHex */ .bO)(option),
        hex = _resolveColorHex.hex,
        border = _resolveColorHex.border;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", _extends({}, props, {
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
        style: {
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          backgroundColor: hex,
          border: "1px solid ".concat(border !== 'transparent' ? border : hex),
          display: 'inline-block'
        }
      }), option);
    },
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, _extends({}, params, {
      label: "Vehicle Color",
      variant: "outlined",
      placeholder: "e.g. Olive Green, White, Black...",
      onChange: e => setVehicleColor(e.target.value)
    })),
    sx: {
      flex: '1 1 45%'
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    label: "Chassis Number",
    variant: "outlined",
    value: chassisNumber,
    onChange: e => setChassisNumber(e.target.value),
    sx: {
      flex: '1 1 45%'
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      flex: '1 1 45%'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, null, "Status"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    value: status,
    label: "Status",
    onChange: e => setStatus(e.target.value)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    value: "Running"
  }, "Running"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    value: "Stopped"
  }, "Stopped"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    value: "Sold"
  }, "Sold"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    value: "Damaged"
  }, "Damaged"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      flex: '1 1 45%'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, null, "Branch"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    value: branchId,
    label: "Branch",
    onChange: e => setBranchId(e.target.value)
  }, branches.map(b => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    key: b.branchId,
    value: b.branchId
  }, b.branchName, " (", b.branchId, ")"))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      mt: 4,
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '10px'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    variant: "outlined",
    color: "secondary",
    onClick: () => navigate('/FleetViewAdmin')
  }, "Cancel"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    variant: "contained",
    type: "submit",
    style: {
      backgroundColor: '#202a5a'
    }
  }, "Save Vehicle")))))));
}

/***/ },

/***/ 95025
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   $y: () => (/* binding */ getEffectiveVehicleColor),
/* harmony export */   Hx: () => (/* binding */ evaluateFleetCompliance),
/* harmony export */   Os: () => (/* binding */ STANDARD_VEHICLE_COLORS),
/* harmony export */   Tk: () => (/* binding */ sanitizeNumericInput),
/* harmony export */   bO: () => (/* binding */ resolveColorHex),
/* harmony export */   lE: () => (/* binding */ normalizeMaintenanceSlipData),
/* harmony export */   sb: () => (/* binding */ isColorWord),
/* harmony export */   u_: () => (/* binding */ isTruckVehicle)
/* harmony export */ });
/* unused harmony exports MANDATORY_DOCS_CAR, MANDATORY_DOCS_TRUCK, parseCanonicalNumeric */
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_0__);

var STANDARD_VEHICLE_COLORS = [{
  name: 'Black',
  hex: '#1e293b'
}, {
  name: 'White',
  hex: '#f8fafc',
  border: '#cbd5e1'
}, {
  name: 'Silver',
  hex: '#94a3b8'
}, {
  name: 'Grey',
  hex: '#64748b'
}, {
  name: 'Dark Grey',
  hex: '#334155'
}, {
  name: 'Charcoal',
  hex: '#374151'
}, {
  name: 'Olive Green',
  hex: '#556b2f'
}, {
  name: 'Green',
  hex: '#16a34a'
}, {
  name: 'Navy Blue',
  hex: '#1e3a8a'
}, {
  name: 'Dark Blue',
  hex: '#1d4ed8'
}, {
  name: 'Blue',
  hex: '#2563eb'
}, {
  name: 'Light Blue',
  hex: '#38bdf8'
}, {
  name: 'Red',
  hex: '#dc2626'
}, {
  name: 'Burgundy',
  hex: '#881337'
}, {
  name: 'Yellow',
  hex: '#eab308'
}, {
  name: 'Brown',
  hex: '#78350f'
}, {
  name: 'Bronze',
  hex: '#92400e'
}, {
  name: 'Gold',
  hex: '#d97706'
}, {
  name: 'Orange',
  hex: '#ea580c'
}, {
  name: 'Beige',
  hex: '#d4c5b9'
}, {
  name: 'Champagne',
  hex: '#fef3c7',
  border: '#d97706'
}];
var KNOWN_COLOR_REGEX = /^(olive\s*green|navy\s*blue|dark\s*(blue|grey|gray|green|red)|light\s*(blue|grey|gray|green)|pearl\s*white|matte\s*black|black|white|grey|gray|silver|red|blue|green|yellow|brown|gold|orange|beige|olive|navy|charcoal|burgundy|bronze|champagne|noir|blanc|gris|rouge|bleu|vert|jaune)$/i;
function isColorWord(str) {
  if (!str || typeof str !== 'string') return false;
  var clean = str.trim();
  return KNOWN_COLOR_REGEX.test(clean);
}
function resolveColorHex(colorName) {
  if (!colorName || typeof colorName !== 'string') {
    return {
      hex: '#64748b',
      border: 'transparent'
    };
  }
  var clean = colorName.trim().toLowerCase();

  // 1. Direct standard list match
  var matched = STANDARD_VEHICLE_COLORS.find(c => c.name.toLowerCase() === clean);
  if (matched) {
    return {
      hex: matched.hex,
      border: matched.border || 'transparent'
    };
  }

  // 2. Compound and semantic color keyword detection
  if (clean.includes('olive')) return {
    hex: '#556b2f',
    border: 'transparent'
  };
  if (clean.includes('navy') || clean.includes('dark blue')) return {
    hex: '#1e3a8a',
    border: 'transparent'
  };
  if (clean.includes('light blue') || clean.includes('sky')) return {
    hex: '#38bdf8',
    border: 'transparent'
  };
  if (clean.includes('blue') || clean.includes('bleu')) return {
    hex: '#2563eb',
    border: 'transparent'
  };
  if (clean.includes('green') || clean.includes('vert')) return {
    hex: '#16a34a',
    border: 'transparent'
  };
  if (clean.includes('burgundy') || clean.includes('wine')) return {
    hex: '#881337',
    border: 'transparent'
  };
  if (clean.includes('red') || clean.includes('rouge')) return {
    hex: '#dc2626',
    border: 'transparent'
  };
  if (clean.includes('dark grey') || clean.includes('dark gray') || clean.includes('charcoal')) return {
    hex: '#334155',
    border: 'transparent'
  };
  if (clean.includes('grey') || clean.includes('gray') || clean.includes('gris')) return {
    hex: '#64748b',
    border: 'transparent'
  };
  if (clean.includes('silver') || clean.includes('argent')) return {
    hex: '#94a3b8',
    border: 'transparent'
  };
  if (clean.includes('white') || clean.includes('blanc') || clean.includes('pearl')) return {
    hex: '#f8fafc',
    border: '#cbd5e1'
  };
  if (clean.includes('black') || clean.includes('noir')) return {
    hex: '#0f172a',
    border: 'transparent'
  };
  if (clean.includes('gold') || clean.includes('or')) return {
    hex: '#d97706',
    border: 'transparent'
  };
  if (clean.includes('yellow') || clean.includes('jaune')) return {
    hex: '#eab308',
    border: 'transparent'
  };
  if (clean.includes('brown') || clean.includes('marron') || clean.includes('bronze')) return {
    hex: '#78350f',
    border: 'transparent'
  };
  if (clean.includes('orange')) return {
    hex: '#ea580c',
    border: 'transparent'
  };
  if (clean.includes('beige') || clean.includes('champagne')) return {
    hex: '#d4c5b9',
    border: 'transparent'
  };
  return {
    hex: '#64748b',
    border: 'transparent'
  };
}
function getEffectiveVehicleColor(car) {
  var vColor = ((car === null || car === void 0 ? void 0 : car.vehicleColor) || '').trim();
  var cNumber = ((car === null || car === void 0 ? void 0 : car.chassisNumber) || '').trim();

  // If chassisNumber is a more specific color (e.g. "OLIVE GREEN" vs "GREEN" or vehicleColor is empty)
  if (isColorWord(cNumber)) {
    if (!vColor || vColor.toUpperCase() === 'N/A') {
      return cNumber;
    }
    // If chassis has specific color like "Olive Green" while vehicleColor is generic "Green"
    if (cNumber.toLowerCase().includes(vColor.toLowerCase()) && cNumber.length > vColor.length) {
      return cNumber;
    }
  }
  if (vColor && vColor.toUpperCase() !== 'N/A') {
    return vColor;
  }
  if (isColorWord(cNumber)) {
    return cNumber;
  }
  return '';
}
var MANDATORY_DOCS_CAR = [{
  key: 'CARTE_ROSE',
  label: 'Carte Rose',
  officialName: 'CARTE ROSE (VEHICLE REGISTRATION CARD)',
  match: /carte\s*rose|registration/i
}, {
  key: 'CONTROLE_TECHNIQUE',
  label: 'Contrôle Technique',
  officialName: 'CONTRÔLE TECHNIQUE (ROADWORTHINESS CERTIFICATE)',
  match: /contr[oô]le\s*technique|roadworthiness/i
}, {
  key: 'STATIONNEMENT',
  label: 'Stationnement',
  officialName: 'STATIONNEMENT',
  match: /stationnement|parking/i
}, {
  key: 'VIGNETTE',
  label: 'Vignette',
  officialName: 'VIGNETTE',
  match: /vignette|road\s*tax/i
}, {
  key: 'ASSURANCE',
  label: 'Attestation d\'Assurance',
  officialName: 'ATTESTATION D\'ASSURANCE (INSURANCE CERTIFICATE)',
  match: /assurance|insurance/i
}];
var MANDATORY_DOCS_TRUCK = [...MANDATORY_DOCS_CAR, {
  key: 'AUTORISATION_TRANSPORT',
  label: 'Autorisation Transport',
  officialName: 'AUTORISATION TRANSPORT (ONLY FOR TRUCKS)',
  match: /autorisation\s*transport|transport\s*authorization/i
}];

/**
 * Checks whether a vehicle is classified as a truck based on its make and model.
 */
function isTruckVehicle(car) {
  var combined = "".concat((car === null || car === void 0 ? void 0 : car.carMake) || '', " ").concat((car === null || car === void 0 ? void 0 : car.carModel) || '').toUpperCase();
  return /(TRUCK|CAMION|TRAILER|BENNE|TRACTEUR|SHACMAN|HOWO|ACTROS)/i.test(combined);
}

/**
 * Evaluates the legal document compliance of a fleet vehicle.
 * Rules:
 * 1. If any mandatory document is missing -> MISSING DOCS (Red)
 * 2. If any mandatory document is UNPAID (isPaid !== true) -> EXPIRED / UNPAID (Red)
 * 3. If any mandatory document has expired (diff < 0) -> EXPIRED (Red)
 * 4. If all exist and are paid, but any expires within 7 days -> EXPIRING SOON (Orange)
 * 5. If all exist, are paid, and valid > 7 days -> OK (Green)
 */
function evaluateFleetCompliance(car) {
  var docs = Array.isArray(car === null || car === void 0 ? void 0 : car.documents) ? car.documents : [];
  var requiredList = isTruckVehicle(car) ? MANDATORY_DOCS_TRUCK : MANDATORY_DOCS_CAR;
  var now = dayjs__WEBPACK_IMPORTED_MODULE_0___default()();
  var missingDocs = [];
  var unpaidDocs = [];
  var expiredDocs = [];
  var expiringSoonDocs = [];
  var checklist = [];
  var _loop = function _loop(req) {
    var matches = docs.filter(d => req.match.test(d.documentName || ''));
    if (matches.length === 0) {
      missingDocs.push(req.label);
      checklist.push({
        key: req.key,
        label: req.label,
        officialName: req.officialName,
        isPresent: false,
        status: 'MISSING',
        badgeText: 'MISSING',
        color: '#d32f2f',
        bgColor: '#ffebee',
        doc: null,
        isPaid: false,
        diffDays: null,
        expiryDate: null
      });
      return 1; // continue
    }

    // Find the latest document for this required paper by expiryDate
    var latest = matches[0];
    for (var i = 1; i < matches.length; i++) {
      if (dayjs__WEBPACK_IMPORTED_MODULE_0___default()(matches[i].expiryDate).isAfter(dayjs__WEBPACK_IMPORTED_MODULE_0___default()(latest.expiryDate))) {
        latest = matches[i];
      }
    }
    var isPaid = latest.isPaid === true || String(latest.isPaid).toLowerCase() === 'true';
    var expDate = dayjs__WEBPACK_IMPORTED_MODULE_0___default()(latest.expiryDate);
    var diffDays = expDate.diff(now, 'day');
    var itemStatus = 'VALID';
    var badgeText = 'VALID & PAID';
    var badgeColor = '#2e7d32';
    var badgeBgColor = '#e8f5e9';
    if (!isPaid) {
      unpaidDocs.push(req.label);
      itemStatus = 'UNPAID';
      badgeText = 'UNPAID';
      badgeColor = '#d32f2f';
      badgeBgColor = '#ffebee';
    } else if (diffDays < 0) {
      expiredDocs.push(req.label);
      itemStatus = 'EXPIRED';
      badgeText = "EXPIRED (".concat(Math.abs(diffDays), "d ago)");
      badgeColor = '#d32f2f';
      badgeBgColor = '#ffebee';
    } else if (diffDays <= 7) {
      var dayText = diffDays <= 0 ? 'today' : "".concat(diffDays, "d");
      expiringSoonDocs.push("".concat(req.label, " (").concat(dayText, ")"));
      itemStatus = 'EXPIRING_SOON';
      badgeText = "EXPIRING (".concat(dayText, ")");
      badgeColor = '#ed6c02';
      badgeBgColor = '#fff3e0';
    }
    checklist.push({
      key: req.key,
      label: req.label,
      officialName: req.officialName,
      isPresent: true,
      status: itemStatus,
      badgeText,
      color: badgeColor,
      bgColor: badgeBgColor,
      doc: latest,
      isPaid,
      diffDays,
      expiryDate: latest.expiryDate
    });
  };
  for (var req of requiredList) {
    if (_loop(req)) continue;
  }

  // Also check non-mandatory custom documents recorded on the vehicle
  docs.forEach(doc => {
    var isCovered = requiredList.some(r => r.match.test(doc.documentName || ''));
    if (!isCovered) {
      var expDate = dayjs__WEBPACK_IMPORTED_MODULE_0___default()(doc.expiryDate);
      var diffDays = expDate.diff(now, 'day');
      var isPaid = doc.isPaid === true || String(doc.isPaid).toLowerCase() === 'true';
      if (!isPaid) {
        if (!unpaidDocs.includes(doc.documentName)) unpaidDocs.push(doc.documentName);
      } else if (diffDays < 0) {
        if (!expiredDocs.includes(doc.documentName)) expiredDocs.push(doc.documentName);
      } else if (diffDays <= 7) {
        expiringSoonDocs.push("".concat(doc.documentName, " (").concat(diffDays <= 0 ? 'today' : diffDays + 'd', ")"));
      }
    }
  });

  // Calculate descriptive status for UI pill badges
  if (docs.length === 0) {
    return {
      status: 'NO DOCS',
      color: '#d32f2f',
      bgColor: '#ffebee',
      tooltip: "No documents recorded. Mandatory: ".concat(requiredList.map(r => r.label).join(', ')),
      severity: 'error',
      missingDocs,
      unpaidDocs,
      expiredDocs,
      expiringSoonDocs,
      checklist,
      requiredList
    };
  }
  if (missingDocs.length > 0) {
    var statusText = missingDocs.length === 1 ? "MISSING: ".concat(missingDocs[0].toUpperCase()) : "MISSING: ".concat(missingDocs[0].toUpperCase(), " +").concat(missingDocs.length - 1);
    return {
      status: statusText,
      color: '#d32f2f',
      bgColor: '#ffebee',
      tooltip: "Missing Mandatory Documents: ".concat(missingDocs.join(', ')),
      severity: 'error',
      missingDocs,
      unpaidDocs,
      expiredDocs,
      expiringSoonDocs,
      checklist,
      requiredList
    };
  }
  if (unpaidDocs.length > 0) {
    var _statusText = unpaidDocs.length === 1 ? "UNPAID: ".concat(unpaidDocs[0].toUpperCase()) : "UNPAID (".concat(unpaidDocs.length, " DOCS)");
    return {
      status: _statusText,
      color: '#d32f2f',
      bgColor: '#ffebee',
      tooltip: "Unpaid Documents: ".concat(unpaidDocs.join(', ')),
      severity: 'error',
      missingDocs,
      unpaidDocs,
      expiredDocs,
      expiringSoonDocs,
      checklist,
      requiredList
    };
  }
  if (expiredDocs.length > 0) {
    var _statusText2 = expiredDocs.length === 1 ? "EXPIRED: ".concat(expiredDocs[0].toUpperCase()) : "EXPIRED (".concat(expiredDocs.length, " DOCS)");
    return {
      status: _statusText2,
      color: '#d32f2f',
      bgColor: '#ffebee',
      tooltip: "Expired Documents: ".concat(expiredDocs.join(', ')),
      severity: 'error',
      missingDocs,
      unpaidDocs,
      expiredDocs,
      expiringSoonDocs,
      checklist,
      requiredList
    };
  }
  if (expiringSoonDocs.length > 0) {
    var _statusText3 = expiringSoonDocs.length === 1 ? "EXPIRING: ".concat(expiringSoonDocs[0].toUpperCase()) : "EXPIRING (".concat(expiringSoonDocs.length, " DOCS)");
    return {
      status: _statusText3,
      color: '#ed6c02',
      bgColor: '#fff3e0',
      tooltip: "Expiring Soon: ".concat(expiringSoonDocs.join(', ')),
      severity: 'warning',
      missingDocs,
      unpaidDocs,
      expiredDocs,
      expiringSoonDocs,
      checklist,
      requiredList
    };
  }
  return {
    status: 'OK',
    color: '#2e7d32',
    bgColor: '#e8f5e9',
    tooltip: 'All mandatory documents active & paid',
    severity: 'success',
    missingDocs,
    unpaidDocs,
    expiredDocs,
    expiringSoonDocs,
    checklist,
    requiredList
  };
}

/**
 * Parses numeric values while normalizing accidental letter O/o typed in place of digit 0
 * (e.g., "O.4" -> 0.4, "o.5" -> 0.5, "0,4" -> 0.4) so quantities are never silently zeroed out.
 */
function parseCanonicalNumeric(raw) {
  var fallback = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 0;
  if (raw === null || raw === undefined || raw === '') return fallback;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : fallback;
  var trimmed = String(raw).trim();
  if (!trimmed) return fallback;
  var normalized = /^[+-]?[0-9Oo]*[.,]?[0-9Oo]+$/.test(trimmed) ? trimmed.replace(/[Oo]/g, '0').replace(/,/g, '.') : trimmed;
  var n = Number(normalized);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Live input sanitizer for numeric fields (itemQty, itemRate, itemDiscount, itemCost, itemBuy).
 * Replaces accidental letter O/o with digit 0 and comma with decimal point so users can type cleanly.
 */
function sanitizeNumericInput(raw) {
  if (typeof raw !== 'string') return raw;
  if (/^[+-]?[0-9Oo]*[.,]?[0-9Oo]*$/.test(raw.trim())) {
    return raw.replace(/[Oo]/g, '0').replace(/,/g, '.');
  }
  return raw;
}
function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

/**
 * Canonical Maintenance Slip normalizer (Rule 255).
 * - Maps canonical Maintenance Order item fields (`itemQty`, `unit`, `itemRate`, `itemDiscount`, `itemAmount`)
 *   with fallbacks for legacy shapes (`quantity`, `rate`, `price`, `amount`).
 * - Handles `EMPTY` custom-description rows properly (displays `itemDescription` instead of "EMPTY" and
 *   filters out truly blank placeholder rows).
 * - Normalizes accidental "O.4" typos in quantities so amounts compute cleanly.
 * - Computes canonical Labor Fees & Discount ($ amount = grossLabor * (laborDiscount / 100) or `laborPercentage`,
 *   NEVER raw `totalDiscount` which stores `labor * pct` before dividing by 100).
 */
function normalizeMaintenanceSlipData(order) {
  if (!order || typeof order !== 'object') {
    return {
      rows: [],
      partsSubtotal: 0,
      grossLabor: 0,
      laborDiscountPct: 0,
      laborDiscountAmount: 0,
      netLabor: 0,
      totalCost: 0,
      hadAnyQtyTypo: false
    };
  }
  var rawItems = Array.isArray(order.items) ? order.items : [];
  var rows = [];
  var hadAnyQtyTypo = false;
  for (var i = 0; i < rawItems.length; i++) {
    var item = rawItems[i];
    if (!item || typeof item !== 'object') continue;
    var rawNameObj = item.itemName;
    var rawNameStr = typeof rawNameObj === 'object' && rawNameObj !== null ? String(rawNameObj.itemName || rawNameObj.name || '').trim() : String(rawNameObj || '').trim();
    var descStr = String(item.itemDescription || item.description || item.newDescription || '').trim();
    var isEmptyName = !rawNameStr || rawNameStr.toUpperCase() === 'EMPTY';
    var rawQtyVal = item.itemQty !== undefined && item.itemQty !== null && item.itemQty !== '' ? item.itemQty : item.quantity !== undefined && item.quantity !== null && item.quantity !== '' ? item.quantity : 0;
    var qty = Math.max(0, parseCanonicalNumeric(rawQtyVal, 0));
    var hadQtyTypo = typeof rawQtyVal === 'string' && /[Oo]/.test(rawQtyVal) && qty > 0;
    if (hadQtyTypo) hadAnyQtyTypo = true;
    var unit = String(item.unit || item.itemUnit || (typeof rawNameObj === 'object' && rawNameObj !== null ? rawNameObj.unit || '' : '')).trim().toUpperCase();
    var rate = parseCanonicalNumeric(item.itemRate !== undefined && item.itemRate !== '' ? item.itemRate : item.rate !== undefined ? item.rate : item.price, 0);
    var discountPct = parseCanonicalNumeric(item.itemDiscount !== undefined && item.itemDiscount !== '' ? item.itemDiscount : item.discountPct, 0);
    var grossLine = round2(qty * rate);
    var netLineComputed = round2(grossLine - grossLine * discountPct / 100);
    var storedAmt = parseCanonicalNumeric(item.itemAmount !== undefined && item.itemAmount !== '' ? item.itemAmount : item.amount, NaN);
    var amount = void 0;
    if (hadQtyTypo && netLineComputed > 0 && (!Number.isFinite(storedAmt) || storedAmt === 0)) {
      amount = netLineComputed;
    } else if (Number.isFinite(storedAmt) && (storedAmt > 0 || netLineComputed === 0)) {
      amount = round2(storedAmt);
    } else {
      amount = netLineComputed;
    }

    // Filter out truly blank EMPTY placeholder rows (no description, no rate, no amount)
    if (isEmptyName && !descStr && rate === 0 && amount === 0) {
      continue;
    }
    var displayName = !isEmptyName ? rawNameStr : descStr || 'Service / Spare Part';
    var displaySubtext = !isEmptyName && descStr && descStr.toUpperCase() !== rawNameStr.toUpperCase() ? descStr : '';
    rows.push({
      id: item.idRow || item._id || "row-".concat(i),
      name: displayName,
      description: displaySubtext,
      qty,
      rawQty: String(rawQtyVal),
      hadQtyTypo,
      unit,
      rate,
      discountPct,
      amount
    });
  }
  var partsSubtotal = rows.length > 0 ? round2(rows.reduce((sum, r) => sum + r.amount, 0)) : round2(parseCanonicalNumeric(order.subTotal, 0));
  var laborQty = parseCanonicalNumeric(order.laborQty, 0);
  var adjustmentNumber = parseCanonicalNumeric(order.adjustmentNumber, 0);
  var grossLaborRaw = parseCanonicalNumeric(order.totalLaborFees, 0);
  var grossLabor = grossLaborRaw > 0 ? round2(grossLaborRaw) : round2(adjustmentNumber * laborQty);
  var laborDiscountPct = parseCanonicalNumeric(order.laborDiscount, 0);
  var storedLaborDiscountAmt = parseCanonicalNumeric(order.laborPercentage, NaN);
  var laborDiscountAmount = 0;
  if (grossLabor > 0 && laborDiscountPct > 0) {
    laborDiscountAmount = round2(grossLabor * (laborDiscountPct / 100));
  } else if (Number.isFinite(storedLaborDiscountAmt) && storedLaborDiscountAmt > 0 && (grossLabor === 0 || storedLaborDiscountAmt <= grossLabor)) {
    laborDiscountAmount = round2(storedLaborDiscountAmt);
  }
  var netLabor = round2(Math.max(0, grossLabor - laborDiscountAmount));
  var storedTotal = parseCanonicalNumeric(order.totalInvoice, NaN);
  var computedTotal = round2(partsSubtotal + netLabor);
  var totalCost = hadAnyQtyTypo ? computedTotal : Number.isFinite(storedTotal) && storedTotal > 0 ? round2(storedTotal) : computedTotal;
  return {
    rows,
    partsSubtotal,
    grossLabor,
    laborDiscountPct,
    laborDiscountAmount,
    netLabor,
    totalCost,
    hadAnyQtyTypo
  };
}

/***/ }

}]);