"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[956],{

/***/ 956
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var _component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(13045);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(13561);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(32005);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(47767);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(86701);
/* harmony import */ var _utils_apiCache__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(46986);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(71510);
/* harmony import */ var _utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(91396);
/* harmony import */ var react_toastify__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(99571);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(14519);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(89828);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(8532);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(88248);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(49799);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(14977);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(37636);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(82022);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(33198);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(64137);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(96627);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(86798);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(70691);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(43884);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(844);
/* harmony import */ var _mui_x_date_pickers_LocalizationProvider__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(75737);
/* harmony import */ var _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(601);
/* harmony import */ var _mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(48484);
/* harmony import */ var _mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(62274);
/* harmony import */ var _NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(95236);
/* harmony import */ var _MessageAdminView__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(83818);
/* harmony import */ var _component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(40301);
/* harmony import */ var _mui_icons_material_Search__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(64745);
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(11848);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_39___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_39__);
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
function BlockTrackingView() {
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
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(""),
    _useState4 = _slicedToArray(_useState3, 2),
    searchTerm = _useState4[0],
    setSearchTerm = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({}),
    _useState6 = _slicedToArray(_useState5, 2),
    actualCounts = _useState6[0],
    setActualCounts = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState8 = _slicedToArray(_useState7, 2),
    focusedField = _useState8[0],
    setFocusedField = _useState8[1];
  var handleCountChange = (type, value) => {
    setActualCounts(prev => _objectSpread(_objectSpread({}, prev), {}, {
      [type]: value
    }));
  };
  var handleCountBlur = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(function* (type, value) {
      if (value === '' || value === undefined || value === null) return;
      var num = Math.max(0, parseInt(value, 10) || 0);
      try {
        yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_7__/* .ENDPOINT_URL */ .m, "/upsert-factory-inventory-count"), {
          blockType: type,
          physicalCount: num,
          dateUpdated: dayjs__WEBPACK_IMPORTED_MODULE_39___default()().format('YYYY-MM-DD')
        });
      } catch (err) {
        console.error('Failed to persist physical count:', err);
      }
    });
    return function handleCountBlur(_x, _x2) {
      return _ref2.apply(this, arguments);
    };
  }();
  var toggleDrawer = () => setSideBar(prev => !prev);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var fetchAccess = /*#__PURE__*/function () {
      var _ref3 = _asyncToGenerator(function* () {
        try {
          var _res$data;
          var res = yield (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_6__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_7__/* .ENDPOINT_URL */ .m, "/grantAccess"));
          var userAccess = (_res$data = res.data) === null || _res$data === void 0 || (_res$data = _res$data.data) === null || _res$data === void 0 ? void 0 : _res$data.find(row => row.userID === user.data.id);
          var isGG = user.data.userName === 'GG';
          if (userAccess) {
            var _userAccess$modules$f;
            var blockAccess = (_userAccess$modules$f = userAccess.modules.find(m => m.moduleName === 'Block-Factory')) === null || _userAccess$modules$f === void 0 ? void 0 : _userAccess$modules$f.access;
            if (!isGG && !(blockAccess !== null && blockAccess !== void 0 && blockAccess.readM)) {
              react_toastify__WEBPACK_IMPORTED_MODULE_9__/* .toast */ .oR.error("You don't have permission to access Inventory.");
              navigate('/AdminHome');
            }
          } else if (!isGG) {
            navigate('/AdminHome');
          }
        } catch (error) {
          console.error('Error fetching access:', error);
        }
      });
      return function fetchAccess() {
        return _ref3.apply(this, arguments);
      };
    }();
    if (user.data.id) fetchAccess();
  }, [user, navigate]);
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState0 = _slicedToArray(_useState9, 2),
    rawRecentProductions = _useState0[0],
    setRawRecentProductions = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState10 = _slicedToArray(_useState1, 2),
    allSales = _useState10[0],
    setAllSales = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState12 = _slicedToArray(_useState11, 2),
    allDamages = _useState12[0],
    setAllDamages = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState14 = _slicedToArray(_useState13, 2),
    config = _useState14[0],
    setConfig = _useState14[1];
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_8__/* .DEFAULT_POS_RATE */ .mr),
    _useState16 = _slicedToArray(_useState15, 2),
    posRate = _useState16[0],
    setPosRate = _useState16[1];
  var fetchAllData = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(function* () {
      try {
        var _cfg$data, _rates$data, _countsRes$data;
        var _yield$Promise$all = yield Promise.all([axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_7__/* .ENDPOINT_URL */ .m, "/block-production")), axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_7__/* .ENDPOINT_URL */ .m, "/block-sales")), axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_7__/* .ENDPOINT_URL */ .m, "/block-damage")), axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_7__/* .ENDPOINT_URL */ .m, "/block-config")), axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_7__/* .ENDPOINT_URL */ .m, "/rateReturn")), axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_7__/* .ENDPOINT_URL */ .m, "/factory-inventory-counts")).catch(() => ({
            data: {
              data: []
            }
          }))]),
          _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 6),
          runs = _yield$Promise$all2[0],
          sales = _yield$Promise$all2[1],
          dmgs = _yield$Promise$all2[2],
          cfg = _yield$Promise$all2[3],
          rates = _yield$Promise$all2[4],
          countsRes = _yield$Promise$all2[5];
        setRawRecentProductions(runs.data.data || []);
        setAllSales(sales.data.data || []);
        setAllDamages(dmgs.data.data || []);
        if (Array.isArray((_cfg$data = cfg.data) === null || _cfg$data === void 0 ? void 0 : _cfg$data.data) && cfg.data.data.length > 0) {
          setConfig((0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_8__/* .pickActiveBlockConfig */ .tY)(cfg.data.data));
        }
        var parsedRate = parseFloat((_rates$data = rates.data) === null || _rates$data === void 0 || (_rates$data = _rates$data.data) === null || _rates$data === void 0 || (_rates$data = _rates$data[0]) === null || _rates$data === void 0 ? void 0 : _rates$data.rateR);
        setPosRate(Number.isFinite(parsedRate) && parsedRate > 100 ? parsedRate : _utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_8__/* .DEFAULT_POS_RATE */ .mr);
        if (Array.isArray((_countsRes$data = countsRes.data) === null || _countsRes$data === void 0 ? void 0 : _countsRes$data.data)) {
          var countMap = {};
          countsRes.data.data.forEach(c => {
            if (c.blockType) countMap[c.blockType] = c.physicalCount;
          });
          setActualCounts(countMap);
        }
      } catch (err) {
        console.error("Error fetching live data:", err);
        react_toastify__WEBPACK_IMPORTED_MODULE_9__/* .toast */ .oR.error("Failed to load live data from server.");
      }
    });
    return function fetchAllData() {
      return _ref4.apply(this, arguments);
    };
  }();
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    fetchAllData();
  }, []);
  var _useState17 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(dayjs__WEBPACK_IMPORTED_MODULE_39___default()().subtract(30, 'day').format('YYYY-MM-DD')),
    _useState18 = _slicedToArray(_useState17, 2),
    startDate = _useState18[0],
    setStartDate = _useState18[1];
  var _useState19 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(dayjs__WEBPACK_IMPORTED_MODULE_39___default()().format('YYYY-MM-DD')),
    _useState20 = _slicedToArray(_useState19, 2),
    endDate = _useState20[0],
    setEndDate = _useState20[1];
  var memoizedData = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    // Monthly Fixed Overheads (Strictly Rent & Taxes)
    var fixedMonthly = config ? parseFloat(config.rentPrice || 0) + parseFloat(config.taxesPrice || 0) : 0;
    var sharedMonthly = config ? parseFloat(config.fuelPrice || 0) + parseFloat(config.transportPrice || 0) + parseFloat(config.commissionPrice || 0) + parseFloat(config.supervisorSalary || 0) + parseFloat(config.staffWages || 0) : 0;
    var filterByDate = arr => arr.filter(item => {
      var itemDate = item.date ? dayjs__WEBPACK_IMPORTED_MODULE_39___default()(item.date).format('YYYY-MM-DD') : '';
      return itemDate >= startDate && itemDate <= endDate;
    });

    // Enrich all productions with USD costs and ensure numeric fields (v2.5.9-STABLE)
    var allProductionsEnriched = rawRecentProductions.map(r => {
      var baseCost = 0;
      var overheadShare = 0;
      var wbFactor = (config === null || config === void 0 ? void 0 : config.wheelbarrowPerM3) || 15;
      var cM3 = (r.concasseWheelbarrows || 0) * (r.sacksUsed || 0) / wbFactor;
      var gM3 = (r.gravelWheelbarrows || 0) * (r.sacksUsed || 0) / wbFactor;
      var sM3 = (r.sandWheelbarrows || 0) * (r.sacksUsed || 0) / wbFactor;
      var calculatedMatCost = config ? (r.cementUsed || r.sacksUsed || 0) * (config.cementPrice || 0) + cM3 * (config.concassePrice || 0) + gM3 * (config.gravelPrice || 0) + sM3 * (config.sandPrice || 0) : 0;
      if (r.totalCost !== undefined && r.totalCost !== null && parseFloat(r.totalCost) > 0) {
        // If totalCost was saved on the production record, respect the historical snapshot!
        var savedTotal = parseFloat(r.totalCost);
        overheadShare = parseFloat(r.overheadSnapshot || r.overheadShareUSD || 0);
        baseCost = r.totalMatCost !== undefined && r.laborPotUSD !== undefined ? parseFloat(r.totalMatCost || 0) + parseFloat(r.laborPotUSD || 0) : savedTotal - overheadShare;
      } else if (r.totalMatCost !== undefined && r.totalMatCost !== null && parseFloat(r.totalMatCost) > 0) {
        // Modern structured runs: trust USD components completely
        var matCost = parseFloat(r.totalMatCost || 0);
        baseCost = matCost + parseFloat(r.laborPotUSD || 0);
        overheadShare = parseFloat(r.overheadSnapshot || r.overheadShareUSD || 0);
      } else if (r.isFinalizedCost) {
        // v2.5.9-STABLE: Trust the captured totalCost and overheadShare
        baseCost = parseFloat(r.totalCost || 0) - parseFloat(r.overheadShareUSD || 0);
        overheadShare = parseFloat(r.overheadShareUSD || 0);
      } else if (r.totalCost && parseFloat(r.totalCost) > 0) {
        // Historical conversion: if > 20000, it's FC, otherwise USD
        var rawCost = parseFloat(r.totalCost);
        baseCost = rawCost > 20000 ? rawCost / posRate : rawCost;
      } else {
        // Fallback for very old records without totalCost
        var mixerShare = (r.sacksUsed || 0) * ((config === null || config === void 0 ? void 0 : config.mixerRatePerSack) || 300);
        baseCost = calculatedMatCost + ((r.laborPot || 0) + mixerShare) / posRate;
      }
      var totalBlocks = parseInt(r.totalBlocks || 0);
      if (totalBlocks === 0) {
        totalBlocks = (r.sackDetails || []).reduce((a, b) => a + (parseInt(b) || 0), 0);
      }
      return _objectSpread(_objectSpread({}, r), {}, {
        baseCostUSD: baseCost,
        overheadShareUSD: overheadShare,
        totalBlocks
      });
    });

    // Group by date to count unique machines for overhead sharing (all-time to be mathematically accurate)
    var machinesByDate = {};
    allProductionsEnriched.forEach(p => {
      if (!machinesByDate[p.date]) machinesByDate[p.date] = new Set();
      machinesByDate[p.date].add(p.machineNo);
    });
    var dailyOverhead = (fixedMonthly + sharedMonthly) / 26;

    // Pre-calculate machine run counts to avoid O(N^2) filter inside map
    var runsCountMap = {};
    allProductionsEnriched.forEach(r => {
      var key = "".concat(r.date, "_").concat(r.machineNo);
      runsCountMap[key] = (runsCountMap[key] || 0) + 1;
    });
    var allProductionsWithCost = allProductionsEnriched.map(p => {
      // If totalCost was already snapshotted, keep it exact!
      if (p.totalCost !== undefined && p.totalCost !== null && parseFloat(p.totalCost) > 0) {
        return _objectSpread(_objectSpread({}, p), {}, {
          totalCost: parseFloat(p.totalCost).toFixed(2),
          totalOverheadShareUSD: parseFloat(p.overheadSnapshot || p.overheadShareUSD || 0).toFixed(2)
        });
      }
      var shareForThisRun = 0;
      if (p.overheadShareUSD && parseFloat(p.overheadShareUSD) > 0) {
        shareForThisRun = parseFloat(p.overheadShareUSD);
      } else if (p.isFinalizedCost) {
        shareForThisRun = parseFloat(p.overheadShareUSD || 0);
      } else {
        var _machinesByDate$p$dat;
        var key = "".concat(p.date, "_").concat(p.machineNo);
        var runsForMachineOnDate = runsCountMap[key] || 1;
        var machinesOnDateCount = ((_machinesByDate$p$dat = machinesByDate[p.date]) === null || _machinesByDate$p$dat === void 0 ? void 0 : _machinesByDate$p$dat.size) || 1;
        shareForThisRun = dailyOverhead / (machinesOnDateCount * runsForMachineOnDate);
      }
      return _objectSpread(_objectSpread({}, p), {}, {
        totalCost: (p.baseCostUSD + shareForThisRun).toFixed(2),
        totalOverheadShareUSD: shareForThisRun.toFixed(2)
      });
    });
    var productionsFiltered = filterByDate(allProductionsWithCost).sort((a, b) => new Date(b.date) - new Date(a.date));
    var salesFiltered = filterByDate(allSales);
    var damagesFiltered = filterByDate(allDamages);

    // All-time Stock Calculations (Ensuring all are numeric)
    var producedAllTime = {};
    var soldAllTime = {};
    var damagedAllTime = {};
    allProductionsEnriched.forEach(p => {
      var type = p.blockType || "Unknown";
      producedAllTime[type] = (producedAllTime[type] || 0) + (parseInt(p.totalBlocks) || 0);
    });
    allSales.forEach(s => {
      var type = s.blockType || "Unknown";
      soldAllTime[type] = (soldAllTime[type] || 0) + (parseInt(s.quantitySold) || 0);
    });
    allDamages.forEach(d => {
      var type = d.blockType || "Unknown";
      damagedAllTime[type] = (damagedAllTime[type] || 0) + (parseInt(d.damagedBlocks) || 0);
    });
    var allTypes = Array.from(new Set([...Object.keys(producedAllTime), ...Object.keys(soldAllTime), ...Object.keys(damagedAllTime)])).filter(t => t !== "Unknown");

    // Calculate all-time average cost fallback for each block type
    var allTimeCostMap = {};
    var allTimeProducedMap = {};
    allProductionsWithCost.forEach(p => {
      var type = p.blockType || "Unknown";
      allTimeCostMap[type] = (allTimeCostMap[type] || 0) + parseFloat(p.totalCost || 0);
      allTimeProducedMap[type] = (allTimeProducedMap[type] || 0) + (parseInt(p.totalBlocks) || 0);
    });
    var allTimeAvgCostMap = {};
    allTypes.forEach(type => {
      var produced = allTimeProducedMap[type] || 0;
      var cost = allTimeCostMap[type] || 0;
      allTimeAvgCostMap[type] = produced > 0 ? cost / produced : 0;
    });

    // Period-specific aggregates for Inventory Table
    var producedInPeriod = {};
    var soldInPeriod = {};
    var damagedInPeriod = {};
    var costInPeriod = {};
    productionsFiltered.forEach(p => {
      var type = p.blockType || "Unknown";
      producedInPeriod[type] = (producedInPeriod[type] || 0) + (parseInt(p.totalBlocks) || 0);
      costInPeriod[type] = (costInPeriod[type] || 0) + parseFloat(p.totalCost || 0);
    });
    salesFiltered.forEach(s => {
      var type = s.blockType || "Unknown";
      soldInPeriod[type] = (soldInPeriod[type] || 0) + (parseInt(s.quantitySold) || 0);
    });
    damagesFiltered.forEach(d => {
      var type = d.blockType || "Unknown";
      damagedInPeriod[type] = (damagedInPeriod[type] || 0) + (parseInt(d.damagedBlocks) || 0);
    });
    var totalProducedInPeriod = productionsFiltered.reduce((s, p) => s + (p.totalBlocks || 0), 0);
    var totalSoldInPeriod = salesFiltered.reduce((s, sl) => {
      var _sl$quantitySold;
      return s + (parseInt((_sl$quantitySold = sl.quantitySold) !== null && _sl$quantitySold !== void 0 ? _sl$quantitySold : sl.quantity) || 0);
    }, 0);
    var totalDamagedInPeriod = damagesFiltered.reduce((s, d) => s + (parseInt(d.damagedBlocks) || 0), 0);
    var totalSacksInPeriod = productionsFiltered.reduce((s, p) => s + (parseInt(p.sacksUsed) || 0), 0);
    var totalRevenueInPeriod = salesFiltered.reduce((s, sl) => s + (parseFloat(sl.totalAmount) || 0), 0);
    var totalCostInPeriod = productionsFiltered.reduce((s, p) => s + parseFloat(p.totalCost || 0), 0);

    // Factory Sales Cash Summary (Paid sales grouped by Cash / Bank / Mobile Money account)
    var cashBreakdown = {};
    var paidSalesTotal = 0;
    var unpaidSalesTotal = 0;
    salesFiltered.forEach(sl => {
      var amt = parseFloat(sl.totalAmount) || 0;
      if (sl.paymentStatus === 'Unpaid') {
        unpaidSalesTotal += amt;
      } else {
        paidSalesTotal += amt;
        var method = sl.paymentMethod || 'Cash';
        var acc = sl.accountName || (method === 'Cash' ? 'Physical Cash' : method);
        var key = "".concat(method, " \u2014 ").concat(acc);
        cashBreakdown[key] = (cashBreakdown[key] || 0) + amt;
      }
    });

    // COGS of Sold Units (using period avgCost or all-time avgCost)
    var cogsOfSold = salesFiltered.reduce((sum, sl) => {
      var _sl$quantitySold2;
      var type = sl.blockType || "Unknown";
      var qty = parseInt((_sl$quantitySold2 = sl.quantitySold) !== null && _sl$quantitySold2 !== void 0 ? _sl$quantitySold2 : sl.quantity) || 0;
      var pProd = producedInPeriod[type] || 0;
      var pCost = costInPeriod[type] || 0;
      var unitCost = pProd > 0 ? pCost / pProd : allTimeAvgCostMap[type] || 0;
      return sum + qty * unitCost;
    }, 0);
    var filteredHistory = searchTerm ? productionsFiltered.filter(p => (p.blockType || "").toLowerCase().includes(searchTerm.toLowerCase()) || (p.machineNo || "").toString().includes(searchTerm)) : productionsFiltered;
    return {
      stats: {
        totalProduced: totalProducedInPeriod,
        totalSold: totalSoldInPeriod,
        totalDamaged: totalDamagedInPeriod,
        efficiency: totalSacksInPeriod > 0 ? (totalProducedInPeriod / totalSacksInPeriod).toFixed(1) : 0,
        totalRevenue: totalRevenueInPeriod,
        totalCost: totalCostInPeriod,
        cogsOfSold,
        grossProfitUSD: (totalRevenueInPeriod - cogsOfSold).toFixed(2),
        paidSalesTotal,
        unpaidSalesTotal,
        cashBreakdown,
        variableCost: productionsFiltered.reduce((s, p) => s + parseFloat(p.baseCostUSD || 0), 0),
        fixedOverhead: productionsFiltered.reduce((s, p) => s + parseFloat(p.totalOverheadShareUSD || 0), 0),
        netProfitUSD: (totalRevenueInPeriod - totalCostInPeriod).toFixed(2)
      },
      inventory: allTypes.map(type => {
        var producedTotal = producedAllTime[type] || 0;
        var soldTotal = soldAllTime[type] || 0;
        var damagedTotal = damagedAllTime[type] || 0;
        var pProduced = producedInPeriod[type] || 0;
        var pCost = costInPeriod[type] || 0;
        var periodAvgCost = pProduced > 0 ? pCost / pProduced : 0;
        var avgCost = periodAvgCost > 0 ? periodAvgCost : allTimeAvgCostMap[type] || 0;
        return {
          type,
          produced: pProduced,
          sold: soldInPeriod[type] || 0,
          damaged: damagedInPeriod[type] || 0,
          stock: producedTotal - soldTotal - damagedTotal,
          avgCost
        };
      }).sort((a, b) => b.stock - a.stock),
      productionHistory: filteredHistory.map(p => ({
        id: p.id || p._id,
        date: p.date,
        machineNo: p.machineNo,
        blockType: p.blockType,
        totalBlocks: p.totalBlocks,
        totalCost: p.totalCost,
        unitCost: (parseFloat(p.totalCost) / (parseInt(p.totalBlocks) || 1)).toFixed(2)
      }))
    };
  }, [rawRecentProductions, allSales, allDamages, config, startDate, endDate, posRate, searchTerm]);
  var stats = memoizedData.stats,
    inventory = memoizedData.inventory,
    productionHistory = memoizedData.productionHistory;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      width: '100%',
      minHeight: '100vh',
      overflowX: 'hidden'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .Ay, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    position: "fixed",
    sx: {
      zIndex: theme => theme.zIndex.drawer + 1,
      backgroundColor: '#30368a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    color: "inherit",
    onClick: toggleDrawer,
    edge: "start",
    sx: {
      mr: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_33__/* ["default"] */ .A, null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h6",
    noWrap: true,
    sx: {
      flexGrow: 1
    }
  }, "FACTORY \u2014 Inventory & Analytics"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_34__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_MessageAdminView__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .A, {
    name: user.data.userName,
    role: user.data.role
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    sx: {
      marginLeft: '10px',
      marginRight: '10px'
    }
  }, user.data.userName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    color: "inherit",
    onClick: handleLogout
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .A, {
    style: {
      color: 'white'
    }
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay, {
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
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      overflow: 'auto'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A, {
    onView5: 5
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(MainContent, {
    open: sideBar
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      mt: 2,
      width: '100%',
      px: 0,
      m: 0
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2,
    sx: {
      mb: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      p: 2,
      display: 'flex',
      alignItems: 'center',
      gap: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_LocalizationProvider__WEBPACK_IMPORTED_MODULE_30__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_31__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_32__/* .DatePicker */ .l, {
    label: "Start Date",
    value: dayjs__WEBPACK_IMPORTED_MODULE_39___default()(startDate),
    onChange: newValue => setStartDate(newValue ? newValue.format('YYYY-MM-DD') : ""),
    format: "DD/MM/YYYY",
    slotProps: {
      textField: {
        size: 'small'
      }
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, null, "to"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_32__/* .DatePicker */ .l, {
    label: "End Date",
    value: dayjs__WEBPACK_IMPORTED_MODULE_39___default()(endDate),
    onChange: newValue => setEndDate(newValue ? newValue.format('YYYY-MM-DD') : ""),
    format: "DD/MM/YYYY",
    slotProps: {
      textField: {
        size: 'small'
      }
    }
  }))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    container: true,
    spacing: 1
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#e3f2fd',
      boxShadow: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    color: "textSecondary",
    gutterBottom: true
  }, "Total Produced"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h4"
  }, stats.totalProduced.toLocaleString())))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#fff3e0',
      boxShadow: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    color: "textSecondary",
    gutterBottom: true
  }, "Total Sold"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h4"
  }, stats.totalSold.toLocaleString())))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#ffebee',
      boxShadow: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    color: "textSecondary",
    gutterBottom: true
  }, "Total Damaged"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h4"
  }, stats.totalDamaged.toLocaleString())))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#e8f5e9',
      boxShadow: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    color: "textSecondary",
    gutterBottom: true
  }, "Total Revenue"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h4",
    color: "success.main"
  }, "$", (stats.totalRevenue || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#fff3e0',
      boxShadow: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    color: "textSecondary",
    gutterBottom: true
  }, "Total Investment & Costing (Period)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    container: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h5"
  }, "$", (stats.totalCost || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sx: {
      textAlign: 'right'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "caption",
    display: "block"
  }, "Variable: ", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("b", null, "$", (stats.variableCost || 0).toLocaleString())), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "caption",
    display: "block"
  }, "Fixed: ", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("b", null, "$", (stats.fixedOverhead || 0).toLocaleString()))))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#e0f2f1',
      boxShadow: 2,
      border: '2px solid #004d40'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    color: "textSecondary",
    gutterBottom: true
  }, "Gross Profit on Sold Units (Period)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h4",
    sx: {
      fontWeight: 'bold',
      color: parseFloat(stats.grossProfitUSD || 0) >= 0 ? 'success.main' : 'error.main'
    }
  }, "$", parseFloat(stats.grossProfitUSD || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "caption",
    display: "block"
  }, "Revenue ($", (stats.totalRevenue || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }), ") \u2212 COGS of Sold ($", (stats.cogsOfSold || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }), ")")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      p: 2,
      borderRadius: 2,
      boxShadow: 2,
      bgcolor: '#f3e5f5',
      border: '1px solid #ce93d8'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 1,
      alignItems: 'center',
      mb: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "subtitle1",
    fontWeight: "bold",
    color: "#6a1b9a"
  }, "Factory Sales Cash Summary (Period \u2014 Non-Double-Counted Reference)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, {
    label: "Paid: $".concat((stats.paidSalesTotal || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })),
    color: "success",
    size: "small"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, {
    label: "Unpaid: $".concat((stats.unpaidSalesTotal || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })),
    color: "warning",
    size: "small"
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      flexWrap: 'wrap'
    }
  }, Object.keys(stats.cashBreakdown || {}).length === 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "caption",
    color: "textSecondary"
  }, "No paid factory sales in this period.") : Object.entries(stats.cashBreakdown).map(_ref5 => {
    var _ref6 = _slicedToArray(_ref5, 2),
      label = _ref6[0],
      amt = _ref6[1];
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, {
      key: label,
      label: "".concat(label, ": $").concat(amt.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })),
      size: "small",
      variant: "outlined",
      sx: {
        bgcolor: '#fff',
        fontWeight: 600
      }
    });
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      p: 2,
      borderRadius: 2,
      boxShadow: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h6",
    gutterBottom: true
  }, "Inventory by Factory Product"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#eee'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, "Product"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "Avg Cost/Unit ($)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "Produced (Period)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "Sold (Period)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "Damaged (Period)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right",
    sx: {
      fontWeight: 'bold'
    }
  }, "In Stock (All-Time)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "center",
    sx: {
      fontWeight: 'bold',
      minWidth: 120
    }
  }, "Physical Count"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right",
    sx: {
      fontWeight: 'bold'
    }
  }, "Variance (Rest)"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, inventory.map(row => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, {
    key: row.type
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, row.type), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "$", (row.avgCost || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, (row.produced || 0).toLocaleString()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, (row.sold || 0).toLocaleString()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, (row.damaged || 0).toLocaleString()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, {
    label: (row.stock || 0).toLocaleString(),
    color: row.stock > 0 ? "success" : "error",
    variant: "outlined",
    size: "small",
    sx: {
      fontWeight: 'bold',
      minWidth: 70
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, {
    size: "small",
    type: "number",
    placeholder: "Count",
    value: actualCounts[row.type] !== undefined ? actualCounts[row.type] : '',
    onChange: e => handleCountChange(row.type, e.target.value),
    onBlur: e => handleCountBlur(row.type, e.target.value),
    sx: {
      width: '100px',
      bgcolor: '#fff',
      borderRadius: 1
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, actualCounts[row.type] !== undefined && actualCounts[row.type] !== '' ? (() => {
    var diff = (parseInt(actualCounts[row.type]) || 0) - row.stock;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      variant: "body2",
      fontWeight: "bold",
      color: diff < 0 ? 'error.main' : diff > 0 ? 'success.main' : 'text.secondary'
    }, diff > 0 ? '+' : '', diff.toLocaleString());
  })() : '-')))))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      p: 3,
      bgcolor: '#f5f5f5',
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h6",
    gutterBottom: true
  }, "Total Investment & Costing"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      mb: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, null, "Production Costs (Materials + Overheads + Labor):"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    fontWeight: "bold"
  }, "$", (stats.totalCost || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      color: stats.totalRevenue - stats.totalCost >= 0 ? 'success.main' : 'error.main'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h6"
  }, "Estimated Profit:"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h6",
    fontWeight: "bold"
  }, "$", ((stats.totalRevenue || 0) - (stats.totalCost || 0)).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      p: 2,
      mt: 3,
      borderRadius: 2,
      boxShadow: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 2,
      flexWrap: 'wrap',
      gap: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    variant: "h6"
  }, "Production Cost History"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, {
    size: "small",
    label: "Search History",
    placeholder: "Machine or Block Type...",
    value: searchTerm,
    onChange: e => setSearchTerm(e.target.value),
    sx: {
      minWidth: 350,
      bgcolor: '#f1f3f4',
      borderRadius: 1
    },
    InputProps: {
      startAdornment: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Search__WEBPACK_IMPORTED_MODULE_37__/* ["default"] */ .A, {
        sx: {
          color: 'action.active',
          mr: 1,
          fontSize: 20
        }
      })
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#eee'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, "Date"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, "Block Type"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "Blocks Produced"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "Total Cost ($)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "Cost per Block ($)"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, productionHistory.map((run, idx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, {
    key: run._id || run.id || idx
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, dayjs__WEBPACK_IMPORTED_MODULE_39___default()(run.date).format('DD/MM/YYYY')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, run.blockType), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, (run.totalBlocks || 0).toLocaleString()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "$", parseFloat(run.totalCost || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "$", (run.totalBlocks > 0 ? parseFloat(run.totalCost || 0) / run.totalBlocks : 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })))))))))))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (BlockTrackingView);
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