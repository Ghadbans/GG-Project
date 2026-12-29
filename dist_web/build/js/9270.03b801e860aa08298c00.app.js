"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[9270],{

/***/ 84735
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
  d: "M7.5 5.6 10 7 8.6 4.5 10 2 7.5 3.4 5 2l1.4 2.5L5 7zm12 9.8L17 14l1.4 2.5L17 19l2.5-1.4L22 19l-1.4-2.5L22 14zM22 2l-2.5 1.4L17 2l1.4 2.5L17 7l2.5-1.4L22 7l-1.4-2.5zm-7.63 5.29a.9959.9959 0 0 0-1.41 0L1.29 18.96c-.39.39-.39 1.02 0 1.41l2.34 2.34c.39.39 1.02.39 1.41 0L16.7 11.05c.39-.39.39-1.02 0-1.41zm-1.03 5.49-2.12-2.12 2.44-2.44 2.12 2.12z"
}), 'AutoFixHigh');

/***/ },

/***/ 59270
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var _component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(13045);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(13561);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(32005);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(47767);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(86701);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(14519);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(89828);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(8532);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(88248);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(71543);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(49799);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(97834);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(25239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(68864);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(72205);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(73357);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(36632);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(33198);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(64137);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(96627);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(86798);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(70691);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(43884);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(82022);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(56655);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(77037);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(46831);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(22477);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(73896);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(58763);
/* harmony import */ var _mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(62274);
/* harmony import */ var _mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(16718);
/* harmony import */ var _mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_40__ = __webpack_require__(28597);
/* harmony import */ var _mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_41__ = __webpack_require__(67034);
/* harmony import */ var _mui_icons_material_AutoFixHigh__WEBPACK_IMPORTED_MODULE_42__ = __webpack_require__(84735);
/* harmony import */ var _mui_icons_material_Search__WEBPACK_IMPORTED_MODULE_43__ = __webpack_require__(64745);
/* harmony import */ var _NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_44__ = __webpack_require__(95236);
/* harmony import */ var _MessageAdminView__WEBPACK_IMPORTED_MODULE_45__ = __webpack_require__(83818);
/* harmony import */ var _component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_46__ = __webpack_require__(40301);
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_47__ = __webpack_require__(11848);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_48__ = __webpack_require__(71510);
/* harmony import */ var react_toastify__WEBPACK_IMPORTED_MODULE_49__ = __webpack_require__(99571);
/* harmony import */ var _utils_nonBlockingDialog__WEBPACK_IMPORTED_MODULE_50__ = __webpack_require__(46542);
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
var MainContent = (0,_mui_material_styles__WEBPACK_IMPORTED_MODULE_47__/* ["default"] */ .Ay)('main', {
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
var EMPTY_PRODUCT = {
  name: '',
  code: '',
  category: 'Blocks',
  unit: 'pcs',
  sellingPriceUSD: 0,
  sellingPriceFC: 0,
  batchUnit: 'Sack (50kg)',
  expectedYieldMin: 30,
  expectedYieldMax: 35,
  recipe: [{
    materialName: 'Cement (50kg)',
    qtyPerBatch: 1,
    unit: 'sack',
    unitCostUSD: 0
  }, {
    materialName: '0-5mm Crushed Aggregate (Concasse)',
    qtyPerBatch: 6,
    unit: 'wheelbarrow',
    unitCostUSD: 0
  }],
  laborPricingMode: 'tiered',
  standardSpots: 3,
  perSackRateFC: 0,
  perUnitRateFC: 0,
  laborTiers: {
    t1_sacks: 6,
    t1_rate: 9000,
    t2_sacks: 7,
    t2_rate: 16500,
    t3_sacks: 8,
    t3_rate: 19000,
    t4_sacks: 12,
    t4_rate: 21500
  },
  damagePenaltyFC: 3000,
  isActive: true,
  notes: ''
};
function FactoryProductsView() {
  var _user$data, _user$data2;
  var navigate = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_4__/* .useNavigate */ .Zp)();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_2__/* .useDispatch */ .wA)();
  var user = (0,react_redux__WEBPACK_IMPORTED_MODULE_2__/* .useSelector */ .d4)(_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_3__/* .selectCurrentUser */ .xu);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState2 = _slicedToArray(_useState, 2),
    sideBar = _useState2[0],
    setSideBar = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState4 = _slicedToArray(_useState3, 2),
    products = _useState4[0],
    setProducts = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState6 = _slicedToArray(_useState5, 2),
    loading = _useState6[0],
    setLoading = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState8 = _slicedToArray(_useState7, 2),
    saving = _useState8[0],
    setSaving = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState0 = _slicedToArray(_useState9, 2),
    searchTerm = _useState0[0],
    setSearchTerm = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState10 = _slicedToArray(_useState1, 2),
    showInactive = _useState10[0],
    setShowInactive = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState12 = _slicedToArray(_useState11, 2),
    dialogOpen = _useState12[0],
    setDialogOpen = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState14 = _slicedToArray(_useState13, 2),
    editingId = _useState14[0],
    setEditingId = _useState14[1];
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(EMPTY_PRODUCT),
    _useState16 = _slicedToArray(_useState15, 2),
    form = _useState16[0],
    setForm = _useState16[1];
  var handleLogout = () => {
    localStorage.removeItem('user');
    dispatch((0,_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_3__/* .logOut */ .je)());
    navigate('/');
  };
  var fetchProducts = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(function* () {
      setLoading(true);
      try {
        var _res$data;
        var res = yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_48__/* .ENDPOINT_URL */ .m, "/factory-products"));
        setProducts(Array.isArray((_res$data = res.data) === null || _res$data === void 0 ? void 0 : _res$data.data) ? res.data.data : []);
      } catch (err) {
        var _err$response;
        react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response = err.response) === null || _err$response === void 0 || (_err$response = _err$response.data) === null || _err$response === void 0 ? void 0 : _err$response.message) || 'Failed to load factory products');
      } finally {
        setLoading(false);
      }
    });
    return function fetchProducts() {
      return _ref2.apply(this, arguments);
    };
  }();
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    fetchProducts();
  }, []);
  var handleOpenCreate = () => {
    setEditingId(null);
    setForm(JSON.parse(JSON.stringify(EMPTY_PRODUCT)));
    setDialogOpen(true);
  };
  var handleOpenEdit = prod => {
    setEditingId(prod._id);
    setForm(_objectSpread(_objectSpread(_objectSpread({}, EMPTY_PRODUCT), prod), {}, {
      recipe: Array.isArray(prod.recipe) && prod.recipe.length > 0 ? prod.recipe.map(r => _objectSpread({}, r)) : [{
        materialName: 'Cement (50kg)',
        qtyPerBatch: 1,
        unit: 'sack',
        unitCostUSD: 0
      }],
      laborTiers: _objectSpread(_objectSpread({}, EMPTY_PRODUCT.laborTiers), prod.laborTiers || {})
    }));
    setDialogOpen(true);
  };
  var handleRecipeChange = (idx, field, val) => {
    setForm(prev => {
      var next = [...prev.recipe];
      next[idx] = _objectSpread(_objectSpread({}, next[idx]), {}, {
        [field]: field === 'qtyPerBatch' || field === 'unitCostUSD' ? Number(val) : val
      });
      return _objectSpread(_objectSpread({}, prev), {}, {
        recipe: next
      });
    });
  };
  var handleAddRecipeRow = () => {
    setForm(prev => _objectSpread(_objectSpread({}, prev), {}, {
      recipe: [...prev.recipe, {
        materialName: '',
        qtyPerBatch: 1,
        unit: 'wheelbarrow',
        unitCostUSD: 0
      }]
    }));
  };
  var handleRemoveRecipeRow = idx => {
    setForm(prev => _objectSpread(_objectSpread({}, prev), {}, {
      recipe: prev.recipe.filter((_, i) => i !== idx)
    }));
  };
  var handleTierChange = (field, val) => {
    setForm(prev => _objectSpread(_objectSpread({}, prev), {}, {
      laborTiers: _objectSpread(_objectSpread({}, prev.laborTiers), {}, {
        [field]: Number(val) || 0
      })
    }));
  };
  var handleSave = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(function* () {
      if (!String(form.name || '').trim()) {
        react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.error('Product name is required');
        return;
      }
      setSaving(true);
      try {
        var payload = _objectSpread(_objectSpread({}, form), {}, {
          name: String(form.name).trim(),
          sellingPriceUSD: Math.max(0, Number(form.sellingPriceUSD) || 0),
          sellingPriceFC: Math.max(0, Number(form.sellingPriceFC) || 0),
          expectedYieldMin: Math.max(0, Number(form.expectedYieldMin) || 0),
          expectedYieldMax: Math.max(0, Number(form.expectedYieldMax) || 0),
          standardSpots: Math.max(1, Number(form.standardSpots) || 3),
          perSackRateFC: Math.max(0, Number(form.perSackRateFC) || 0),
          perUnitRateFC: Math.max(0, Number(form.perUnitRateFC) || 0),
          damagePenaltyFC: Math.max(0, Number(form.damagePenaltyFC) || 0),
          recipe: (form.recipe || []).filter(r => String(r.materialName || '').trim())
        });
        if (editingId) {
          yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.put("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_48__/* .ENDPOINT_URL */ .m, "/update-factory-product/").concat(editingId), payload);
          react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.success('Factory product updated!');
        } else {
          yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_48__/* .ENDPOINT_URL */ .m, "/create-factory-product"), payload);
          react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.success('Factory product created!');
        }
        setDialogOpen(false);
        yield fetchProducts();
      } catch (err) {
        var _err$response2;
        react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response2 = err.response) === null || _err$response2 === void 0 || (_err$response2 = _err$response2.data) === null || _err$response2 === void 0 ? void 0 : _err$response2.message) || 'Failed to save product');
      } finally {
        setSaving(false);
      }
    });
    return function handleSave() {
      return _ref3.apply(this, arguments);
    };
  }();
  var handleToggleActive = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(function* (prod) {
      try {
        yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.put("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_48__/* .ENDPOINT_URL */ .m, "/update-factory-product/").concat(prod._id), {
          isActive: !prod.isActive
        });
        react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.success("\"".concat(prod.name, "\" ").concat(!prod.isActive ? 'activated' : 'deactivated'));
        yield fetchProducts();
      } catch (err) {
        var _err$response3;
        react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response3 = err.response) === null || _err$response3 === void 0 || (_err$response3 = _err$response3.data) === null || _err$response3 === void 0 ? void 0 : _err$response3.message) || 'Failed to update status');
      }
    });
    return function handleToggleActive(_x) {
      return _ref4.apply(this, arguments);
    };
  }();
  var handleDelete = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(function* (prod) {
      if (!(yield (0,_utils_nonBlockingDialog__WEBPACK_IMPORTED_MODULE_50__/* .confirmAction */ .fN)("Delete \"".concat(prod.name, "\"? (Products with existing production/sales history cannot be deleted and should be deactivated instead.)")))) {
        return;
      }
      try {
        yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.delete("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_48__/* .ENDPOINT_URL */ .m, "/delete-factory-product/").concat(prod._id));
        react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.success("\"".concat(prod.name, "\" deleted"));
        yield fetchProducts();
      } catch (err) {
        var _err$response4;
        react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response4 = err.response) === null || _err$response4 === void 0 || (_err$response4 = _err$response4.data) === null || _err$response4 === void 0 ? void 0 : _err$response4.message) || 'Cannot delete product');
      }
    });
    return function handleDelete(_x2) {
      return _ref5.apply(this, arguments);
    };
  }();
  var handleSeedDefaults = /*#__PURE__*/function () {
    var _ref6 = _asyncToGenerator(function* () {
      try {
        var _res$data2;
        var res = yield axios__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_48__/* .ENDPOINT_URL */ .m, "/seed-default-factory-products"), {});
        react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.success(((_res$data2 = res.data) === null || _res$data2 === void 0 ? void 0 : _res$data2.message) || 'Default products synced');
        yield fetchProducts();
      } catch (err) {
        var _err$response5;
        react_toastify__WEBPACK_IMPORTED_MODULE_49__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response5 = err.response) === null || _err$response5 === void 0 || (_err$response5 = _err$response5.data) === null || _err$response5 === void 0 ? void 0 : _err$response5.message) || 'Seed failed');
      }
    });
    return function handleSeedDefaults() {
      return _ref6.apply(this, arguments);
    };
  }();
  var filtered = products.filter(p => {
    if (!showInactive && p.isActive === false) return false;
    if (!searchTerm.trim()) return true;
    var q = searchTerm.toLowerCase();
    return String(p.name || '').toLowerCase().includes(q) || String(p.code || '').toLowerCase().includes(q) || String(p.category || '').toLowerCase().includes(q);
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#f4f6f8'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .Ay, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    position: "fixed",
    sx: {
      zIndex: theme => theme.zIndex.drawer + 1,
      backgroundColor: '#30368a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    color: "inherit",
    edge: "start",
    onClick: () => setSideBar(!sideBar),
    sx: {
      mr: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_38__/* ["default"] */ .A, null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "h6",
    noWrap: true,
    component: "div",
    sx: {
      flexGrow: 1,
      fontWeight: 700
    }
  }, "FACTORY \u2014 Products & Recipes Manager"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_44__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_MessageAdminView__WEBPACK_IMPORTED_MODULE_45__/* ["default"] */ .A, {
    name: user === null || user === void 0 || (_user$data = user.data) === null || _user$data === void 0 ? void 0 : _user$data.userName,
    role: user === null || user === void 0 || (_user$data2 = user.data) === null || _user$data2 === void 0 ? void 0 : _user$data2.role
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_46__/* ["default"] */ .A, {
    onClick: handleLogout
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    variant: "persistent",
    open: sideBar,
    sx: {
      width: drawerWidth,
      flexShrink: 0,
      '& .MuiDrawer-paper': {
        width: drawerWidth,
        boxSizing: 'border-box',
        backgroundColor: '#fff'
      }
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A, null))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(MainContent, {
    open: sideBar
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    maxWidth: "xl",
    sx: {
      py: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    sx: {
      p: 3,
      mb: 3,
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 2,
      mb: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "h5",
    fontWeight: 700,
    color: "#30368a"
  }, "Factory Products & Production Recipes"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "body2",
    color: "text.secondary"
  }, "Configure manufactured items, unit selling prices, expected yields per batch/sack, raw material recipes, and labor rules.")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1.5,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    variant: "outlined",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_AutoFixHigh__WEBPACK_IMPORTED_MODULE_42__/* ["default"] */ .A, null),
    onClick: handleSeedDefaults
  }, "Sync Default Blocks"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    variant: "contained",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_39__/* ["default"] */ .A, null),
    onClick: handleOpenCreate,
    sx: {
      backgroundColor: '#30368a'
    }
  }, "Add Product"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 2,
      alignItems: 'center',
      flexWrap: 'wrap',
      mb: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    size: "small",
    placeholder: "Search products, codes, categories...",
    value: searchTerm,
    onChange: e => setSearchTerm(e.target.value),
    sx: {
      minWidth: 280
    },
    InputProps: {
      startAdornment: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
        position: "start"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Search__WEBPACK_IMPORTED_MODULE_43__/* ["default"] */ .A, {
        fontSize: "small"
      }))
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    control: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
      checked: showInactive,
      onChange: e => setShowInactive(e.target.checked)
    }),
    label: "Show Inactive"
  })), loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'center',
      py: 5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, null)) : filtered.length === 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
    severity: "info"
  }, "No factory products found. Click \"Add Product\" or \"Sync Default Blocks\".") : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, {
    sx: {
      backgroundColor: '#eef2ff'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Product")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Category")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "right"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Selling Price")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Expected Yield / Batch")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Raw Material Recipe")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Labor Mode")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "right"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Damage Penalty")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Active")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, "Actions")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, null, filtered.map(p => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    key: p._id,
    hover: true,
    sx: {
      opacity: p.isActive === false ? 0.55 : 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    fontWeight: 700,
    variant: "body2"
  }, p.name), p.code && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "caption",
    color: "text.secondary"
  }, p.code)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, {
    label: p.category || 'Blocks',
    size: "small",
    variant: "outlined"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "right"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "body2",
    fontWeight: 600
  }, "$", Number(p.sellingPriceUSD || 0).toFixed(2)), Number(p.sellingPriceFC || 0) > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "caption",
    color: "text.secondary"
  }, Number(p.sellingPriceFC).toLocaleString(), " FC")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, {
    size: "small",
    color: "primary",
    variant: "outlined",
    label: "".concat(p.expectedYieldMin || 0, "\u2013").concat(p.expectedYieldMax || 0, " ").concat(p.unit || 'pcs', " / ").concat(p.batchUnit || 'Sack')
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, (p.recipe || []).length === 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "caption",
    color: "text.secondary"
  }, "\u2014") : (p.recipe || []).map((r, i) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    key: i,
    variant: "caption",
    display: "block"
  }, "\u2022 ", r.qtyPerBatch, " ", r.unit, " ", r.materialName))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, {
    size: "small",
    label: p.laborPricingMode === 'per_sack' ? "Per Sack (".concat(Number(p.perSackRateFC || 0).toLocaleString(), " FC)") : p.laborPricingMode === 'per_unit' ? "Per Unit (".concat(Number(p.perUnitRateFC || 0).toLocaleString(), " FC)") : 'Tiered (Sacks)'
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "right"
  }, Number(p.damagePenaltyFC || 0).toLocaleString(), " FC"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    size: "small",
    checked: p.isActive !== false,
    onChange: () => handleToggleActive(p)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, {
    align: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_31__/* ["default"] */ .A, {
    title: "Edit Product & Recipe"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    size: "small",
    color: "primary",
    onClick: () => handleOpenEdit(p)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A, {
    fontSize: "small"
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_31__/* ["default"] */ .A, {
    title: "Delete (Blocked if historical records exist)"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    size: "small",
    color: "error",
    onClick: () => handleDelete(p)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_41__/* ["default"] */ .A, {
    fontSize: "small"
  })))))))))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_32__/* ["default"] */ .A, {
    disableEnforceFocus: true,
    disableRestoreFocus: true,
    open: dialogOpen,
    onClose: () => setDialogOpen(false),
    maxWidth: "md",
    fullWidth: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_33__/* ["default"] */ .A, {
    sx: {
      fontWeight: 700,
      color: '#30368a'
    }
  }, editingId ? "Edit Factory Product \u2014 ".concat(form.name) : 'Create New Factory Product'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_34__/* ["default"] */ .A, {
    dividers: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2,
    sx: {
      mt: 0.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 5
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Product Name *",
    placeholder: "e.g. Block 20, Pavers 6cm, Curbstone",
    value: form.name,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      name: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Code",
    placeholder: "e.g. BLK-20",
    value: form.code,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      code: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    select: true,
    size: "small",
    label: "Category",
    value: form.category,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      category: e.target.value
    }))
  }, ['Blocks', 'Pavers', 'Curbstones', 'Precast', 'Custom'].map(c => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .A, {
    key: c,
    value: c
  }, c)))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Unit",
    value: form.unit,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      unit: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Selling Price (USD)",
    value: form.sellingPriceUSD,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      sellingPriceUSD: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Selling Price (FC)",
    value: form.sellingPriceFC,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      sellingPriceFC: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Expected Yield Min / Batch",
    value: form.expectedYieldMin,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      expectedYieldMin: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Expected Yield Max / Batch",
    value: form.expectedYieldMax,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      expectedYieldMax: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    sx: {
      my: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, {
    label: "Raw Material Consumption Recipe (per Batch / Sack)",
    size: "small"
  })), (form.recipe || []).map((row, idx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    container: true,
    spacing: 1,
    key: idx,
    sx: {
      mb: 1
    },
    alignItems: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 5
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Material Name",
    placeholder: "e.g. Cement (50kg), 0-5mm Crushed Aggregate",
    value: row.materialName,
    onChange: e => handleRecipeChange(idx, 'materialName', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 4,
    sm: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Qty / Batch",
    value: row.qtyPerBatch,
    onChange: e => handleRecipeChange(idx, 'qtyPerBatch', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 4,
    sm: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Unit",
    value: row.unit,
    onChange: e => handleRecipeChange(idx, 'unit', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 3,
    sm: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Cost USD",
    value: row.unitCostUSD,
    onChange: e => handleRecipeChange(idx, 'unitCostUSD', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 1,
    sm: 1
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    size: "small",
    color: "error",
    onClick: () => handleRemoveRecipeRow(idx)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_41__/* ["default"] */ .A, {
    fontSize: "small"
  }))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    size: "small",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_39__/* ["default"] */ .A, null),
    onClick: handleAddRecipeRow
  }, "Add Material Ingredient")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    sx: {
      my: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, {
    label: "Labor & Damage Rules",
    size: "small"
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    select: true,
    size: "small",
    label: "Labor Pricing Mode",
    value: form.laborPricingMode,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      laborPricingMode: e.target.value
    }))
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .A, {
    value: "tiered"
  }, "Tiered (by Sacks)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .A, {
    value: "per_sack"
  }, "Per Sack (FC)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .A, {
    value: "per_unit"
  }, "Per Unit Produced (FC)"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Standard Crew Spots",
    value: form.standardSpots,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      standardSpots: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Damage Penalty (FC / unit)",
    value: form.damagePenaltyFC,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      damagePenaltyFC: e.target.value
    }))
  })), form.laborPricingMode === 'per_sack' && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Per-Sack Team Rate (FC)",
    value: form.perSackRateFC,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      perSackRateFC: e.target.value
    }))
  })), form.laborPricingMode === 'per_unit' && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "Per-Unit Team Rate (FC)",
    value: form.perUnitRateFC,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      perUnitRateFC: e.target.value
    }))
  })), form.laborPricingMode === 'tiered' && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "T1 Max Sacks",
    value: form.laborTiers.t1_sacks,
    onChange: e => handleTierChange('t1_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "T1 Rate / Sack (FC)",
    value: form.laborTiers.t1_rate,
    onChange: e => handleTierChange('t1_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "T2 Max Sacks",
    value: form.laborTiers.t2_sacks,
    onChange: e => handleTierChange('t2_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "T2 Flat Rate (FC)",
    value: form.laborTiers.t2_rate,
    onChange: e => handleTierChange('t2_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "T3 Max Sacks",
    value: form.laborTiers.t3_sacks,
    onChange: e => handleTierChange('t3_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "T3 Flat Rate (FC)",
    value: form.laborTiers.t3_rate,
    onChange: e => handleTierChange('t3_rate', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "T4 Max Sacks",
    value: form.laborTiers.t4_sacks,
    onChange: e => handleTierChange('t4_sacks', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 6,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "number",
    label: "T4 Flat Rate (FC)",
    value: form.laborTiers.t4_rate,
    onChange: e => handleTierChange('t4_rate', e.target.value)
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Notes",
    value: form.notes,
    onChange: e => setForm(_objectSpread(_objectSpread({}, form), {}, {
      notes: e.target.value
    }))
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_37__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    onClick: () => setDialogOpen(false)
  }, "Cancel"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    variant: "contained",
    onClick: handleSave,
    disabled: saving,
    sx: {
      backgroundColor: '#30368a'
    }
  }, saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (FactoryProductsView);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ }

}]);