"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[2400],{

/***/ 59086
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
var _default = exports.A = (0, _createSvgIcon.default)([/*#__PURE__*/(0, _jsxRuntime.jsx)("circle", {
  cx: "12",
  cy: "12",
  r: "3.2"
}, "0"), /*#__PURE__*/(0, _jsxRuntime.jsx)("path", {
  d: "M9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5"
}, "1")], 'PhotoCamera');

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

/***/ 52400
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(47767);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(86701);
/* harmony import */ var _utils_apiCache__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(46986);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(73357);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(97834);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(36632);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(86531);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(73896);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(71543);
/* harmony import */ var _mui_icons_material_ArrowBack__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(92659);
/* harmony import */ var _mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(16718);
/* harmony import */ var _mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(81730);
/* harmony import */ var _mui_icons_material_PhotoCamera__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(59086);
/* harmony import */ var _mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(98984);
/* harmony import */ var _mui_icons_material_Visibility__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(5673);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_23___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_23__);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(71510);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(13561);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(32005);
/* harmony import */ var _utils_permissionUtils__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(13266);
/* harmony import */ var _utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(61667);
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
















function InspectionReportForm() {
  var _user$data3, _user$data4, _user$data7, _user$data8;
  var navigate = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_1__/* .useNavigate */ .Zp)();
  var _useParams = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_1__/* .useParams */ .g)(),
    id = _useParams.id;
  var isEditing = Boolean(id);
  var user = (0,react_redux__WEBPACK_IMPORTED_MODULE_25__/* .useSelector */ .d4)(_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_26__/* .selectCurrentUser */ .xu);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState2 = _slicedToArray(_useState, 2),
    grantAccessDoc = _useState2[0],
    setGrantAccessDoc = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState4 = _slicedToArray(_useState3, 2),
    accessLoaded = _useState4[0],
    setAccessLoaded = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState6 = _slicedToArray(_useState5, 2),
    companyBranches = _useState6[0],
    setCompanyBranches = _useState6[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var fetchGrantAndBranches = /*#__PURE__*/function () {
      var _ref = _asyncToGenerator(function* () {
        try {
          var _grantRes$data, _profileRes$data;
          var storesUserId = localStorage.getItem('user');
          var _yield$Promise$all = yield Promise.all([(0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_3__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/grantAccess")).catch(() => ({
              data: {
                data: []
              }
            })), (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_3__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/companyProfile")).catch(() => ({
              data: {
                data: []
              }
            }))]),
            _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2),
            grantRes = _yield$Promise$all2[0],
            profileRes = _yield$Promise$all2[1];
          var list = (grantRes === null || grantRes === void 0 || (_grantRes$data = grantRes.data) === null || _grantRes$data === void 0 ? void 0 : _grantRes$data.data) || [];
          var matched = list.find(row => {
            var _user$data, _user$data2;
            return row.userID === ((user === null || user === void 0 || (_user$data = user.data) === null || _user$data === void 0 ? void 0 : _user$data.id) || storesUserId) || (row.employeeName || '').trim().toLowerCase() === ((user === null || user === void 0 || (_user$data2 = user.data) === null || _user$data2 === void 0 ? void 0 : _user$data2.userName) || '').trim().toLowerCase();
          });
          setGrantAccessDoc(matched || null);
          var profile = Array.isArray(profileRes === null || profileRes === void 0 || (_profileRes$data = profileRes.data) === null || _profileRes$data === void 0 ? void 0 : _profileRes$data.data) ? profileRes.data.data[0] : null;
          var rawBranches = Array.isArray(profile === null || profile === void 0 ? void 0 : profile.branches) ? profile.branches : [];
          var normalized = rawBranches.map(b => {
            var bId = String((b === null || b === void 0 ? void 0 : b.branchId) || (b === null || b === void 0 ? void 0 : b.branchCode) || (b === null || b === void 0 ? void 0 : b.branchName) || '').trim();
            var bName = String((b === null || b === void 0 ? void 0 : b.branchName) || (b === null || b === void 0 ? void 0 : b.branchId) || '').trim();
            return bId ? {
              branchId: bId,
              branchName: bName || bId
            } : null;
          }).filter(Boolean);
          setCompanyBranches(normalized.length > 0 ? normalized : [{
            branchId: 'HQ',
            branchName: 'HEADQUARTERS'
          }]);
        } catch (err) {
          console.error('Error loading grantAccess/branches in InspectionReportForm:', err);
          setCompanyBranches([{
            branchId: 'HQ',
            branchName: 'HEADQUARTERS'
          }]);
        } finally {
          setAccessLoaded(true);
        }
      });
      return function fetchGrantAndBranches() {
        return _ref.apply(this, arguments);
      };
    }();
    fetchGrantAndBranches();
  }, [user === null || user === void 0 || (_user$data3 = user.data) === null || _user$data3 === void 0 ? void 0 : _user$data3.id, user === null || user === void 0 || (_user$data4 = user.data) === null || _user$data4 === void 0 ? void 0 : _user$data4.userName]);
  var irPerms = (0,_utils_permissionUtils__WEBPACK_IMPORTED_MODULE_27__/* .getInspectionReportPermissions */ .XN)((user === null || user === void 0 ? void 0 : user.data) || user, grantAccessDoc);
  var canSaveReport = isEditing ? irPerms.canEdit : irPerms.canCreate;
  var allowedBranches = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    var _user$data5, _user$data6;
    var allBranches = companyBranches.length > 0 ? companyBranches : [{
      branchId: 'HQ',
      branchName: 'HEADQUARTERS'
    }];
    var uName = (user === null || user === void 0 || (_user$data5 = user.data) === null || _user$data5 === void 0 ? void 0 : _user$data5.userName) || '';
    if (uName === 'GG') return allBranches;
    var assignedRaw = Array.isArray(grantAccessDoc === null || grantAccessDoc === void 0 ? void 0 : grantAccessDoc.branches) ? grantAccessDoc.branches.map(b => String(b || '').trim()).filter(Boolean) : [];
    if (assignedRaw.length > 0) {
      var assignedLower = new Set(assignedRaw.map(b => b.toLowerCase()));
      var matched = allBranches.filter(b => assignedLower.has(b.branchId.toLowerCase()) || assignedLower.has(b.branchName.toLowerCase()));
      if (matched.length > 0) return matched;
      return assignedRaw.map(b => ({
        branchId: b,
        branchName: b
      }));
    }
    var roleUpper = String((user === null || user === void 0 || (_user$data6 = user.data) === null || _user$data6 === void 0 ? void 0 : _user$data6.role) || '').trim().toUpperCase();
    if (roleUpper === 'CEO' || roleUpper === 'ADMIN') return allBranches;
    var saved = localStorage.getItem('selectedBranch');
    var fallbackId = saved && saved !== 'ALL' && saved !== 'All' ? saved : allBranches[0].branchId;
    var found = allBranches.find(b => b.branchId === fallbackId || b.branchName === fallbackId);
    return found ? [found] : [allBranches[0]];
  }, [companyBranches, grantAccessDoc, user === null || user === void 0 || (_user$data7 = user.data) === null || _user$data7 === void 0 ? void 0 : _user$data7.userName, user === null || user === void 0 || (_user$data8 = user.data) === null || _user$data8 === void 0 ? void 0 : _user$data8.role]);
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(isEditing),
    _useState8 = _slicedToArray(_useState7, 2),
    loading = _useState8[0],
    setLoading = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState0 = _slicedToArray(_useState9, 2),
    saving = _useState0[0],
    setSaving = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState10 = _slicedToArray(_useState1, 2),
    errorMessage = _useState10[0],
    setErrorMessage = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState12 = _slicedToArray(_useState11, 2),
    successMessage = _useState12[0],
    setSuccessMessage = _useState12[1];

  // Client Selection List
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState14 = _slicedToArray(_useState13, 2),
    customers = _useState14[0],
    setCustomers = _useState14[1];

  // Form Fields
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Technical Inspection & Corrective Action Report'),
    _useState16 = _slicedToArray(_useState15, 2),
    reportTitle = _useState16[0],
    setReportTitle = _useState16[1];
  var _useState17 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState18 = _slicedToArray(_useState17, 2),
    subject = _useState18[0],
    setSubject = _useState18[1];
  var _useState19 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(dayjs__WEBPACK_IMPORTED_MODULE_23___default()().format('YYYY-MM-DD')),
    _useState20 = _slicedToArray(_useState19, 2),
    date = _useState20[0],
    setDate = _useState20[1];
  var _useState21 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState22 = _slicedToArray(_useState21, 2),
    location = _useState22[0],
    setLocation = _useState22[1];
  var _useState23 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Global Gate Technical Team'),
    _useState24 = _slicedToArray(_useState23, 2),
    preparedBy = _useState24[0],
    setPreparedBy = _useState24[1];
  var _useState25 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState26 = _slicedToArray(_useState25, 2),
    customerId = _useState26[0],
    setCustomerId = _useState26[1];
  var _useState27 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState28 = _slicedToArray(_useState27, 2),
    customerName = _useState28[0],
    setCustomerName = _useState28[1];
  var _useState29 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState30 = _slicedToArray(_useState29, 2),
    customerAddress = _useState30[0],
    setCustomerAddress = _useState30[1];
  var _useState31 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState32 = _slicedToArray(_useState31, 2),
    customerPhone = _useState32[0],
    setCustomerPhone = _useState32[1];
  var _useState33 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(() => {
      var saved = localStorage.getItem('selectedBranch');
      return saved && saved !== 'ALL' && saved !== 'All' ? saved : 'HQ';
    }),
    _useState34 = _slicedToArray(_useState33, 2),
    branchId = _useState34[0],
    setBranchId = _useState34[1];

  // Rule 193: Auto-assign branch to logged-in user's active / assigned branch
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!allowedBranches || allowedBranches.length === 0) return;
    if (allowedBranches.length === 1) {
      if (!isEditing) {
        setBranchId(allowedBranches[0].branchId);
      }
      return;
    }
    if (!isEditing) {
      var saved = localStorage.getItem('selectedBranch');
      var activeMatch = saved && saved !== 'ALL' && saved !== 'All' ? allowedBranches.find(b => b.branchId === saved || b.branchName === saved) : null;
      if (activeMatch) {
        setBranchId(activeMatch.branchId);
      } else if (!allowedBranches.some(b => b.branchId === branchId)) {
        setBranchId(allowedBranches[0].branchId);
      }
    }
  }, [allowedBranches, isEditing]);
  var effectiveBranchId = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    var _allowedBranches$;
    if (allowedBranches.length === 1 && !isEditing) {
      return allowedBranches[0].branchId;
    }
    var found = allowedBranches.find(b => b.branchId === branchId || b.branchName === branchId);
    if (found) return found.branchId;
    return branchId || ((_allowedBranches$ = allowedBranches[0]) === null || _allowedBranches$ === void 0 ? void 0 : _allowedBranches$.branchId) || 'HQ';
  }, [allowedBranches, branchId, isEditing]);
  var _useState35 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('DRAFT'),
    _useState36 = _slicedToArray(_useState35, 2),
    status = _useState36[0],
    setStatus = _useState36[1];

  // Optional Module Linking (Rule 191)
  var _useState37 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState38 = _slicedToArray(_useState37, 2),
    linkedModule = _useState38[0],
    setLinkedModule = _useState38[1];
  var _useState39 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState40 = _slicedToArray(_useState39, 2),
    linkedRecordId = _useState40[0],
    setLinkedRecordId = _useState40[1];
  var _useState41 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState42 = _slicedToArray(_useState41, 2),
    linkedRecordNumber = _useState42[0],
    setLinkedRecordNumber = _useState42[1];
  var _useState43 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState44 = _slicedToArray(_useState43, 2),
    clientDocuments = _useState44[0],
    setClientDocuments = _useState44[1];
  var _useState45 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState46 = _slicedToArray(_useState45, 2),
    loadingClientDocs = _useState46[0],
    setLoadingClientDocs = _useState46[1];

  // Section 1: Findings (Clean & Empty)
  var _useState47 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState48 = _slicedToArray(_useState47, 2),
    findingsIntro = _useState48[0],
    setFindingsIntro = _useState48[1];
  var _useState49 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
      title: '',
      description: ''
    }]),
    _useState50 = _slicedToArray(_useState49, 2),
    findings = _useState50[0],
    setFindings = _useState50[1];
  var _useState51 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState52 = _slicedToArray(_useState51, 2),
    photosSection1 = _useState52[0],
    setPhotosSection1 = _useState52[1];

  // Section 2: Solutions & Action Plan Table (Clean & Empty)
  var _useState53 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState54 = _slicedToArray(_useState53, 2),
    solutionIntro = _useState54[0],
    setSolutionIntro = _useState54[1];
  var _useState55 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
      actionItem: '',
      scope: ''
    }]),
    _useState56 = _slicedToArray(_useState55, 2),
    actionItems = _useState56[0],
    setActionItems = _useState56[1];
  var _useState57 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState58 = _slicedToArray(_useState57, 2),
    photosSection2 = _useState58[0],
    setPhotosSection2 = _useState58[1];

  // Next steps
  var _useState59 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState60 = _slicedToArray(_useState59, 2),
    nextSteps = _useState60[0],
    setNextSteps = _useState60[1];

  // Fetch Customers (Newest to Oldest) & Initial Report if editing
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var fetchCustomers = /*#__PURE__*/function () {
      var _ref2 = _asyncToGenerator(function* () {
        try {
          var _res$data;
          var res = yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/customer"));
          var list = Array.isArray(res.data) ? res.data : ((_res$data = res.data) === null || _res$data === void 0 ? void 0 : _res$data.data) || [];
          // Reverse array so newest registered clients appear at top of dropdown
          setCustomers(list.slice().reverse());
        } catch (err) {
          console.error('Error fetching customers:', err);
        }
      });
      return function fetchCustomers() {
        return _ref2.apply(this, arguments);
      };
    }();
    fetchCustomers();
    if (isEditing) {
      var fetchReport = /*#__PURE__*/function () {
        var _ref3 = _asyncToGenerator(function* () {
          try {
            var res = yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/inspection-reports/").concat(id));
            if (res.data && res.data.success) {
              var r = res.data.data;
              setReportTitle(r.reportTitle || 'Technical Inspection & Corrective Action Report');
              setSubject(r.subject || '');
              setDate(r.date ? dayjs__WEBPACK_IMPORTED_MODULE_23___default()(r.date).format('YYYY-MM-DD') : dayjs__WEBPACK_IMPORTED_MODULE_23___default()().format('YYYY-MM-DD'));
              setLocation(r.location || '');
              setPreparedBy(r.preparedBy || 'Global Gate Technical Team');
              setCustomerId(r.customerId || '');
              setCustomerName(r.customerName || '');
              setCustomerAddress(r.customerAddress || '');
              setCustomerPhone(r.customerPhone || '');
              setBranchId(r.branchId || 'HQ');
              setStatus(r.status || 'DRAFT');
              setLinkedModule(r.linkedModule || '');
              setLinkedRecordId(r.linkedRecordId ? String(r.linkedRecordId) : '');
              setLinkedRecordNumber(r.linkedRecordNumber || '');
              setFindingsIntro(r.findingsIntro || '');
              setFindings(Array.isArray(r.findings) && r.findings.length > 0 ? r.findings : [{
                title: '',
                description: ''
              }]);
              setPhotosSection1(Array.isArray(r.photosSection1) ? r.photosSection1 : []);
              setSolutionIntro(r.solutionIntro || '');
              setActionItems(Array.isArray(r.actionItems) && r.actionItems.length > 0 ? r.actionItems : [{
                actionItem: '',
                scope: ''
              }]);
              setPhotosSection2(Array.isArray(r.photosSection2) ? r.photosSection2 : []);
              setNextSteps(r.nextSteps || '');
            }
          } catch (err) {
            console.error('Error fetching report:', err);
            setErrorMessage('Failed to load report.');
          } finally {
            setLoading(false);
          }
        });
        return function fetchReport() {
          return _ref3.apply(this, arguments);
        };
      }();
      fetchReport();
    }
  }, [id, isEditing]);

  // Rule 191: Fetch client's existing Quotations, Invoices, Projects, and Maintenance Orders in parallel
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var cleanId = customerId && String(customerId).trim() && String(customerId).trim() !== 'null' && String(customerId).trim() !== 'undefined' ? String(customerId).trim() : '';
    if (!cleanId) {
      setClientDocuments([]);
      setLoadingClientDocs(false);
      return;
    }
    var cancelled = false;
    var fetchClientDocs = /*#__PURE__*/function () {
      var _ref4 = _asyncToGenerator(function* () {
        setLoadingClientDocs(true);
        try {
          var _estRes$data, _invRes$data, _projRes$data, _maintRes$data;
          var branchQuery = effectiveBranchId && effectiveBranchId !== 'ALL' && effectiveBranchId !== 'All' ? "&branchId=".concat(encodeURIComponent(effectiveBranchId)) : '';
          var _yield$Promise$all3 = yield Promise.all([(0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_3__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/estimation?customerId=").concat(encodeURIComponent(cleanId), "&summary=true").concat(branchQuery)).catch(() => ({
              data: {
                data: []
              }
            })), (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_3__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/invoice?customerId=").concat(encodeURIComponent(cleanId), "&summary=true").concat(branchQuery)).catch(() => ({
              data: {
                data: []
              }
            })), (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_3__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/projects?customerId=").concat(encodeURIComponent(cleanId)).concat(branchQuery)).catch(() => ({
              data: {
                data: []
              }
            })), (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_3__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/maintenance?customerId=").concat(encodeURIComponent(cleanId), "&summary=true").concat(branchQuery)).catch(() => ({
              data: {
                data: []
              }
            }))]),
            _yield$Promise$all4 = _slicedToArray(_yield$Promise$all3, 4),
            estRes = _yield$Promise$all4[0],
            invRes = _yield$Promise$all4[1],
            projRes = _yield$Promise$all4[2],
            maintRes = _yield$Promise$all4[3];
          if (cancelled) return;
          var quotations = ((estRes === null || estRes === void 0 || (_estRes$data = estRes.data) === null || _estRes$data === void 0 ? void 0 : _estRes$data.data) || []).map(q => ({
            module: 'quotation',
            groupLabel: 'Quotations (Q-)',
            id: String(q._id),
            number: q.estimateName || "Q-".concat(String(q.estimateNumber || 0).padStart(6, '0')),
            title: q.estimateSubject || '',
            date: q.estimateDate || null,
            status: q.status || ''
          }));
          var invoices = ((invRes === null || invRes === void 0 || (_invRes$data = invRes.data) === null || _invRes$data === void 0 ? void 0 : _invRes$data.data) || []).map(inv => ({
            module: 'invoice',
            groupLabel: 'Invoices (INV-)',
            id: String(inv._id),
            number: inv.invoiceName || "INV-".concat(String(inv.invoiceNumber || 0).padStart(6, '0')),
            title: inv.invoiceSubject || '',
            date: inv.invoiceDate || null,
            status: inv.status || ''
          }));
          var projects = ((projRes === null || projRes === void 0 || (_projRes$data = projRes.data) === null || _projRes$data === void 0 ? void 0 : _projRes$data.data) || []).map(p => ({
            module: 'project',
            groupLabel: 'Projects (P-)',
            id: String(p._id),
            number: "P-".concat(String(p.projectNumber || 0).padStart(6, '0')),
            title: p.projectName || '',
            date: p.startDate || null,
            status: p.status || ''
          }));
          var maintenance = ((maintRes === null || maintRes === void 0 || (_maintRes$data = maintRes.data) === null || _maintRes$data === void 0 ? void 0 : _maintRes$data.data) || []).map(m => ({
            module: 'maintenance',
            groupLabel: 'Maintenance Orders (M-)',
            id: String(m._id),
            number: m.serviceName || "M-".concat(String(m.serviceNumber || 0).padStart(6, '0')),
            title: m.itemDescriptionInfo || m.defectDescription || m.model || '',
            date: m.serviceDate || null,
            status: m.status || ''
          }));
          setClientDocuments([...quotations, ...invoices, ...projects, ...maintenance]);
        } catch (err) {
          console.error('Error fetching client documents for linking:', err);
          if (!cancelled) setClientDocuments([]);
        } finally {
          if (!cancelled) setLoadingClientDocs(false);
        }
      });
      return function fetchClientDocs() {
        return _ref4.apply(this, arguments);
      };
    }();
    fetchClientDocs();
    return () => {
      cancelled = true;
    };
  }, [customerId, effectiveBranchId]);
  var selectedLinkedDoc = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    if (!linkedModule || !linkedRecordId) return null;
    var found = clientDocuments.find(d => d.module === linkedModule && String(d.id) === String(linkedRecordId));
    if (found) return found;
    var groupMap = {
      quotation: 'Quotations (Q-)',
      invoice: 'Invoices (INV-)',
      project: 'Projects (P-)',
      maintenance: 'Maintenance Orders (M-)'
    };
    return {
      module: linkedModule,
      groupLabel: groupMap[linkedModule] || 'Linked Document',
      id: String(linkedRecordId),
      number: linkedRecordNumber || String(linkedRecordId),
      title: '',
      date: null,
      status: ''
    };
  }, [linkedModule, linkedRecordId, linkedRecordNumber, clientDocuments]);

  // Section 1: Findings Row Operations
  var handleAddFinding = () => {
    setFindings(prev => [...prev, {
      title: '',
      description: ''
    }]);
  };
  var handleUpdateFinding = (index, field, value) => {
    setFindings(prev => {
      var copy = [...prev];
      copy[index][field] = value;
      return copy;
    });
  };
  var handleDeleteFinding = index => {
    setFindings(prev => prev.filter((_, i) => i !== index));
  };

  // Section 2: Action Items Table Row Operations
  var handleAddActionItem = () => {
    setActionItems(prev => [...prev, {
      actionItem: '',
      scope: ''
    }]);
  };
  var handleUpdateActionItem = (index, field, value) => {
    setActionItems(prev => {
      var copy = [...prev];
      copy[index][field] = value;
      return copy;
    });
  };
  var handleDeleteActionItem = index => {
    setActionItems(prev => prev.filter((_, i) => i !== index));
  };

  // Photo Upload Handler (Resizes via HTML5 Canvas to max 1400px & compresses to JPEG 0.78)
  var handlePhotoUpload = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(function* (e, section) {
      var files = Array.from(e.target.files || []);
      e.target.value = '';
      if (files.length === 0) return;
      var processedPhotos = [];
      for (var file of files) {
        try {
          var compressedUrl = yield (0,_utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_28__/* .compressImageFile */ .QZ)(file, {
            maxDimension: 1400,
            quality: 0.78
          });
          processedPhotos.push({
            url: compressedUrl,
            caption: file.name.replace(/\.[^/.]+$/, '').toUpperCase()
          });
        } catch (err) {
          console.error('Error compressing inspection photo:', err);
          setErrorMessage("Could not process image \"".concat(file.name, "\". Please try another photo."));
        }
      }
      if (processedPhotos.length > 0) {
        if (section === 1) {
          setPhotosSection1(prev => [...prev, ...processedPhotos]);
        } else {
          setPhotosSection2(prev => [...prev, ...processedPhotos]);
        }
      }
    });
    return function handlePhotoUpload(_x, _x2) {
      return _ref5.apply(this, arguments);
    };
  }();
  var handleUpdatePhotoCaption = (index, caption, section) => {
    if (section === 1) {
      setPhotosSection1(prev => {
        var copy = [...prev];
        copy[index].caption = caption;
        return copy;
      });
    } else {
      setPhotosSection2(prev => {
        var copy = [...prev];
        copy[index].caption = caption;
        return copy;
      });
    }
  };
  var handleDeletePhoto = (index, section) => {
    if (section === 1) {
      setPhotosSection1(prev => prev.filter((_, i) => i !== index));
    } else {
      setPhotosSection2(prev => prev.filter((_, i) => i !== index));
    }
  };

  // Save / Submit Form
  var handleSubmit = /*#__PURE__*/function () {
    var _ref6 = _asyncToGenerator(function* () {
      var andView = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : false;
      if (accessLoaded && !canSaveReport) {
        setErrorMessage("You do not have permission to ".concat(isEditing ? 'edit' : 'create', " Technical Inspection Reports."));
        return;
      }
      if (!subject.trim()) {
        setErrorMessage('Report Subject is required.');
        return;
      }
      if (!location.trim()) {
        setErrorMessage('Inspection Location is required.');
        return;
      }
      setSaving(true);
      setErrorMessage('');
      setSuccessMessage('');
      try {
        // Compress any oversized legacy Base64 photos before transmitting to API
        var optimizedPhotosSection1 = yield Promise.all((photosSection1 || []).map(/*#__PURE__*/function () {
          var _ref7 = _asyncToGenerator(function* (photo) {
            return _objectSpread(_objectSpread({}, photo), {}, {
              url: yield (0,_utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_28__/* .compressDataUrlIfLarge */ .cD)(photo === null || photo === void 0 ? void 0 : photo.url, {
                maxDimension: 1400,
                quality: 0.78
              })
            });
          });
          return function (_x3) {
            return _ref7.apply(this, arguments);
          };
        }()));
        var optimizedPhotosSection2 = yield Promise.all((photosSection2 || []).map(/*#__PURE__*/function () {
          var _ref8 = _asyncToGenerator(function* (photo) {
            return _objectSpread(_objectSpread({}, photo), {}, {
              url: yield (0,_utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_28__/* .compressDataUrlIfLarge */ .cD)(photo === null || photo === void 0 ? void 0 : photo.url, {
                maxDimension: 1400,
                quality: 0.78
              })
            });
          });
          return function (_x4) {
            return _ref8.apply(this, arguments);
          };
        }()));
        var cleanCustomerId = customerId && String(customerId).trim() && String(customerId).trim() !== 'null' && String(customerId).trim() !== 'undefined' ? String(customerId).trim() : null;
        var cleanLinkedRecordId = linkedModule && linkedRecordId && String(linkedRecordId).trim() && String(linkedRecordId).trim() !== 'null' && String(linkedRecordId).trim() !== 'undefined' ? String(linkedRecordId).trim() : null;
        var payload = {
          reportTitle,
          subject,
          date,
          location,
          preparedBy,
          customerId: cleanCustomerId,
          customerName,
          customerAddress,
          customerPhone,
          branchId: effectiveBranchId,
          status,
          linkedModule: cleanLinkedRecordId ? linkedModule : '',
          linkedRecordId: cleanLinkedRecordId,
          linkedRecordNumber: cleanLinkedRecordId ? linkedRecordNumber : '',
          findingsIntro,
          findings,
          photosSection1: optimizedPhotosSection1,
          solutionIntro,
          actionItems,
          photosSection2: optimizedPhotosSection2,
          nextSteps
        };
        var savedId = id;
        if (isEditing) {
          var res = yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.put("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/inspection-reports/").concat(id), payload);
          savedId = res.data.data._id;
        } else {
          var _res = yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_24__/* .ENDPOINT_URL */ .m, "/inspection-reports"), payload);
          savedId = _res.data.data._id;
        }
        setSuccessMessage('Inspection report saved successfully!');
        if (andView && savedId) {
          navigate("/InspectionReportPrintView/".concat(savedId));
        } else {
          setTimeout(() => navigate('/InspectionReportView'), 800);
        }
      } catch (err) {
        var _err$response;
        console.error('Error saving inspection report:', err);
        setErrorMessage(((_err$response = err.response) === null || _err$response === void 0 || (_err$response = _err$response.data) === null || _err$response === void 0 ? void 0 : _err$response.error) || err.message || 'Failed to save report.');
      } finally {
        setSaving(false);
      }
    });
    return function handleSubmit() {
      return _ref6.apply(this, arguments);
    };
  }();
  if (loading) {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f8fafc'
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, null));
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      backgroundColor: '#f8fafc',
      minHeight: '100vh',
      py: {
        xs: 2,
        md: 4
      }
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    maxWidth: "lg"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 3,
      flexWrap: 'wrap',
      gap: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      gap: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    onClick: () => navigate('/InspectionReportView'),
    sx: {
      color: '#0f172a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_ArrowBack__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "h5",
    sx: {
      fontWeight: 700,
      color: '#0f172a'
    }
  }, isEditing ? 'Edit Inspection Report' : 'New Technical Inspection Report')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    variant: "contained",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null),
    onClick: () => handleSubmit(false),
    disabled: saving,
    sx: {
      backgroundColor: '#30368a',
      '&:hover': {
        backgroundColor: '#1e2468'
      },
      textTransform: 'none'
    }
  }, saving ? 'Saving...' : 'Save'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    variant: "contained",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Visibility__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, null),
    onClick: () => handleSubmit(true),
    disabled: saving,
    sx: {
      backgroundColor: '#0284c7',
      '&:hover': {
        backgroundColor: '#0369a1'
      },
      textTransform: 'none'
    }
  }, "Save & View"))), errorMessage && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    severity: "error",
    sx: {
      mb: 3
    }
  }, errorMessage), successMessage && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    severity: "success",
    sx: {
      mb: 3
    }
  }, successMessage), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    sx: {
      p: {
        xs: 2,
        sm: 3
      },
      mb: 3,
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      fontWeight: 700,
      color: '#1e293b',
      mb: 2
    }
  }, "1. Report Overview & Client Metadata"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 8
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Report Header Title",
    value: reportTitle,
    onChange: e => setReportTitle(e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    type: "date",
    label: "Inspection Date",
    value: date,
    onChange: e => setDate(e.target.value),
    InputLabelProps: {
      shrink: true
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Report Subject * *",
    placeholder: "e.g. Overheating & Relocation of AC Outdoor Units",
    value: subject,
    onChange: e => setSubject(e.target.value),
    required: true
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Inspection Location / Room * *",
    placeholder: "e.g. Under-Stairway Mechanical Room & Exterior Wall",
    value: location,
    onChange: e => setLocation(e.target.value),
    required: true
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    id: "search-customer-select",
    options: customers,
    getOptionLabel: option => {
      if (typeof option === 'string') return option;
      var name = option.Customer || option.customerFullName || "".concat(option.customerFirstName || '', " ").concat(option.customerLastName || '').trim() || 'Client';
      var comp = option.companyName && option.companyName.trim() && option.companyName.trim().toLowerCase() !== name.toLowerCase() ? " \xB7 ".concat(option.companyName) : '';
      var branch = option.branchId && option.branchId !== 'HQ' ? " [".concat(option.branchId, "]") : '';
      return "".concat(name).concat(comp).concat(branch).trim();
    },
    filterOptions: (options, state) => {
      var input = (state.inputValue || '').toLowerCase().trim();
      if (!input) return options;
      return options.filter(opt => {
        var name = (opt.Customer || opt.customerFullName || "".concat(opt.customerFirstName || '', " ").concat(opt.customerLastName || '')).toLowerCase();
        var company = (opt.companyName || '').toLowerCase();
        var invoice = (opt.invoiceName || '').toLowerCase();
        var phone = (opt.customerCompanyPhone || opt.customerPhone || opt.phone || opt.tel || opt.contactPhone || '').toLowerCase();
        return name.includes(input) || company.includes(input) || invoice.includes(input) || phone.includes(input);
      });
    },
    renderOption: (props, option) => {
      var name = option.Customer || option.customerFullName || "".concat(option.customerFirstName || '', " ").concat(option.customerLastName || '').trim() || 'Client';
      var comp = option.companyName && option.companyName.trim() && option.companyName.trim().toLowerCase() !== name.toLowerCase() ? option.companyName : null;
      var branch = option.branchId || 'HQ';
      var phone = option.customerCompanyPhone || option.customerPhone || option.phone || option.mobile || '';
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", _extends({}, props, {
        key: option._id
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
        sx: {
          width: '100%',
          py: 0.5
        }
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
        variant: "body2",
        sx: {
          fontWeight: 600,
          color: '#1e293b'
        }
      }, name), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
        variant: "caption",
        sx: {
          color: '#64748b'
        }
      }, comp ? "".concat(comp, " \xB7 ") : '', "Branch: ", branch, " ", phone ? "\xB7 ".concat(phone) : '')));
    },
    value: customers.find(c => c._id === customerId) || null,
    onChange: (event, newValue) => {
      if (newValue) {
        setCustomerId(newValue._id);
        var name = newValue.customerFullName || newValue.companyName || newValue.Customer || "".concat(newValue.customerFirstName || '', " ").concat(newValue.customerLastName || '').trim() || '';
        var addr = [newValue.billingAddress, newValue.billingCity].filter(Boolean).join(', ');
        var phone = newValue.customerCompanyPhone || newValue.customerPhone || newValue.phone || newValue.mobile || '';
        setCustomerName(name);
        setCustomerAddress(addr);
        setCustomerPhone(phone);
        if (String(newValue._id) !== String(customerId)) {
          setLinkedModule('');
          setLinkedRecordId('');
          setLinkedRecordNumber('');
        }
      } else {
        setCustomerId('');
        setCustomerName('');
        setCustomerAddress('');
        setCustomerPhone('');
        setLinkedModule('');
        setLinkedRecordId('');
        setLinkedRecordNumber('');
      }
    },
    isOptionEqualToValue: (option, value) => option._id === (value === null || value === void 0 ? void 0 : value._id),
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, _extends({}, params, {
      size: "small",
      label: "Search & Select Client / Customer",
      placeholder: "Type client or company name..."
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Client Name",
    placeholder: "Auto-filled or type direct client name",
    value: customerName,
    onChange: e => setCustomerName(e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Prepared By (Department / Lead)",
    value: preparedBy,
    onChange: e => setPreparedBy(e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    id: "link-existing-document-select",
    options: clientDocuments,
    loading: loadingClientDocs,
    disabled: !customerId && !selectedLinkedDoc,
    groupBy: option => option.groupLabel,
    value: selectedLinkedDoc,
    onChange: (event, newValue) => {
      if (newValue) {
        setLinkedModule(newValue.module);
        setLinkedRecordId(newValue.id);
        setLinkedRecordNumber(newValue.number);
      } else {
        setLinkedModule('');
        setLinkedRecordId('');
        setLinkedRecordNumber('');
      }
    },
    isOptionEqualToValue: (option, value) => (option === null || option === void 0 ? void 0 : option.module) === (value === null || value === void 0 ? void 0 : value.module) && String(option === null || option === void 0 ? void 0 : option.id) === String(value === null || value === void 0 ? void 0 : value.id),
    getOptionLabel: option => {
      if (!option) return '';
      return "".concat(option.number).concat(option.title ? " \u2014 ".concat(option.title) : '');
    },
    renderOption: (props, option) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", _extends({}, props, {
      key: "".concat(option.module, "-").concat(option.id)
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
      sx: {
        width: '100%',
        py: 0.3
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
      variant: "body2",
      sx: {
        fontWeight: 600,
        color: '#1e293b'
      }
    }, option.number, option.status ? " [".concat(option.status, "]") : ''), (option.title || option.date) && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
      variant: "caption",
      sx: {
        color: '#64748b'
      }
    }, option.title ? "".concat(option.title) : '', option.title && option.date ? ' · ' : '', option.date ? dayjs__WEBPACK_IMPORTED_MODULE_23___default()(option.date).format('DD/MM/YYYY') : ''))),
    noOptionsText: customerId ? loadingClientDocs ? 'Loading client documents...' : 'No Quotations, Invoices, Projects, or Maintenance Orders found for this client' : 'Select a client first to link an existing document',
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, _extends({}, params, {
      size: "small",
      label: "Link to Existing Document (Optional)",
      placeholder: "None \u2014 Standalone Report",
      helperText: selectedLinkedDoc ? "Linked to ".concat(selectedLinkedDoc.groupLabel, ": ").concat(selectedLinkedDoc.number) : 'Optional: link this report to an existing Quotation, Invoice, Project, or Maintenance Order for the selected client, or leave blank for a standalone report.',
      InputProps: _objectSpread(_objectSpread({}, params.InputProps), {}, {
        endAdornment: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, loadingClientDocs ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
          color: "inherit",
          size: 16
        }) : null, params.InputProps.endAdornment)
      })
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, allowedBranches.length <= 1 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Branch",
    value: allowedBranches[0] ? allowedBranches[0].branchId === allowedBranches[0].branchName ? allowedBranches[0].branchId : "".concat(allowedBranches[0].branchId, " \u2014 ").concat(allowedBranches[0].branchName) : effectiveBranchId,
    InputProps: {
      readOnly: true
    },
    disabled: true
  }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    select: true,
    label: "Branch",
    value: effectiveBranchId,
    onChange: e => setBranchId(e.target.value)
  }, allowedBranches.map(b => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    key: b.branchId,
    value: b.branchId
  }, b.branchId === b.branchName ? b.branchId : "".concat(b.branchId, " \u2014 ").concat(b.branchName))), !allowedBranches.some(b => b.branchId === effectiveBranchId) && effectiveBranchId && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    value: effectiveBranchId
  }, effectiveBranchId))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    select: true,
    label: "Report Status",
    value: status,
    onChange: e => setStatus(e.target.value)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    value: "DRAFT"
  }, "DRAFT"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    value: "COMPLETED"
  }, "COMPLETED"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    value: "SENT TO CLIENT"
  }, "SENT TO CLIENT"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    value: "CONVERTED TO QUOTE"
  }, "CONVERTED TO QUOTE"))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    sx: {
      p: {
        xs: 2,
        sm: 3
      },
      mb: 3,
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      fontWeight: 700,
      color: '#1e293b'
    }
  }, "2. Section 1 \u2014 Current Situation & Root Cause Findings"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    size: "small",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, null),
    onClick: handleAddFinding,
    sx: {
      textTransform: 'none',
      color: '#0284c7',
      fontWeight: 600
    }
  }, "Add Finding Bullet")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    multiline: true,
    rows: 2,
    size: "small",
    label: "Section 1 Introduction Narrative",
    placeholder: "e.g. During our technical inspection of the condenser units housed inside the enclosed room beneath the stairway...",
    value: findingsIntro,
    onChange: e => setFindingsIntro(e.target.value),
    sx: {
      mb: 2.5
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      mb: 3
    }
  }, findings.map((finding, idx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    key: idx,
    sx: {
      p: 2,
      border: '1px solid #e2e8f0',
      borderRadius: 1.5,
      backgroundColor: '#ffffff',
      position: 'relative'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "subtitle2",
    sx: {
      fontWeight: 700,
      color: '#334155'
    }
  }, "Bullet Point #", idx + 1), findings.length > 1 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    size: "small",
    onClick: () => handleDeleteFinding(idx),
    sx: {
      color: '#ef4444'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    fontSize: "small"
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    container: true,
    spacing: 1.5
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Bold Headline Title",
    placeholder: "e.g. Insufficient Room Volume & Heat Accumulation",
    value: finding.title,
    onChange: e => handleUpdateFinding(idx, 'title', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 8
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    multiline: true,
    rows: 2,
    size: "small",
    label: "Technical Observation & Detail",
    placeholder: "e.g. The enclosed room is too compact to accommodate active units simultaneously with restricted airflow...",
    value: finding.description,
    onChange: e => handleUpdateFinding(idx, 'description', e.target.value)
  })))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    sx: {
      my: 2
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "subtitle1",
    sx: {
      fontWeight: 700,
      color: '#334155'
    }
  }, "Section 1 Inspection Photos (", photosSection1.length, ")"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    component: "label",
    size: "small",
    variant: "outlined",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_PhotoCamera__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, null),
    sx: {
      textTransform: 'none',
      color: '#0284c7',
      borderColor: '#0284c7'
    }
  }, "Upload Photo(s)", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("input", {
    type: "file",
    hidden: true,
    multiple: true,
    accept: "image/*",
    onChange: e => handlePhotoUpload(e, 1)
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2
  }, photosSection1.map((photo, pIdx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6,
    md: 4,
    key: pIdx
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    sx: {
      p: 1.5,
      border: '1px solid #e2e8f0',
      borderRadius: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    component: "img",
    src: (0,_utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_28__/* .resolveInspectionPhotoUrl */ .sF)(photo.url),
    alt: photo.caption,
    sx: {
      width: '100%',
      height: 160,
      objectFit: 'cover',
      borderRadius: 1,
      mb: 1
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Figure ".concat(pIdx + 1, " Caption"),
    value: photo.caption,
    onChange: e => handleUpdatePhotoCaption(pIdx, e.target.value, 1)
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    size: "small",
    onClick: () => handleDeletePhoto(pIdx, 1),
    sx: {
      color: '#ef4444'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    fontSize: "small"
  })))))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    sx: {
      p: {
        xs: 2,
        sm: 3
      },
      mb: 3,
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      fontWeight: 700,
      color: '#1e293b'
    }
  }, "3. Section 2 \u2014 Recommended Corrective Solution & Action Plan Table"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    size: "small",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, null),
    onClick: handleAddActionItem,
    sx: {
      textTransform: 'none',
      color: '#0284c7',
      fontWeight: 600
    }
  }, "Add Action Row")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    multiline: true,
    rows: 2,
    size: "small",
    label: "Section 2 Solution Narrative",
    placeholder: "e.g. To permanently resolve the thermal buildup and protect compressor reliability, we recommend the following scope of work:",
    value: solutionIntro,
    onChange: e => setSolutionIntro(e.target.value),
    sx: {
      mb: 2.5
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "subtitle2",
    sx: {
      fontWeight: 700,
      color: '#334155',
      mb: 1
    }
  }, "Action Plan Table Rows"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      mb: 3
    }
  }, actionItems.map((item, idx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    key: idx,
    sx: {
      p: 2,
      border: '1px solid #e2e8f0',
      borderRadius: 1.5,
      backgroundColor: '#ffffff',
      position: 'relative'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "subtitle2",
    sx: {
      fontWeight: 700,
      color: '#334155'
    }
  }, "Action Item #", idx + 1), actionItems.length > 1 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    size: "small",
    onClick: () => handleDeleteActionItem(idx),
    sx: {
      color: '#ef4444'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    fontSize: "small"
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    container: true,
    spacing: 1.5
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Action Item",
    placeholder: "e.g. 1. Remove Existing Exhaust Fans",
    value: item.actionItem,
    onChange: e => handleUpdateActionItem(idx, 'actionItem', e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 8
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    multiline: true,
    rows: 2,
    size: "small",
    label: "Technical Scope & Execution Details",
    placeholder: "e.g. Dismantle and remove existing ventilation fans from louver opening...",
    value: item.scope,
    onChange: e => handleUpdateActionItem(idx, 'scope', e.target.value)
  })))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    sx: {
      my: 2
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "subtitle1",
    sx: {
      fontWeight: 700,
      color: '#334155'
    }
  }, "Section 2 Solution Photos (", photosSection2.length, ")"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    component: "label",
    size: "small",
    variant: "outlined",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_PhotoCamera__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, null),
    sx: {
      textTransform: 'none',
      color: '#0284c7',
      borderColor: '#0284c7'
    }
  }, "Upload Solution Photo", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("input", {
    type: "file",
    hidden: true,
    multiple: true,
    accept: "image/*",
    onChange: e => handlePhotoUpload(e, 2)
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2
  }, photosSection2.map((photo, pIdx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6,
    md: 4,
    key: pIdx
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    sx: {
      p: 1.5,
      border: '1px solid #e2e8f0',
      borderRadius: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    component: "img",
    src: (0,_utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_28__/* .resolveInspectionPhotoUrl */ .sF)(photo.url),
    alt: photo.caption,
    sx: {
      width: '100%',
      height: 160,
      objectFit: 'cover',
      borderRadius: 1,
      mb: 1
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Figure Caption",
    value: photo.caption,
    onChange: e => handleUpdatePhotoCaption(pIdx, e.target.value, 2)
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    size: "small",
    onClick: () => handleDeletePhoto(pIdx, 2),
    sx: {
      color: '#ef4444'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    fontSize: "small"
  })))))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    sx: {
      p: {
        xs: 2,
        sm: 3
      },
      mb: 3,
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    variant: "h6",
    sx: {
      fontWeight: 700,
      color: '#1e293b',
      mb: 2
    }
  }, "4. Section 3 \u2014 Next Steps"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    fullWidth: true,
    multiline: true,
    rows: 3,
    size: "small",
    label: "Next Steps Description",
    placeholder: "e.g. Upon review and approval of this technical recommendation, Global Gate SARL will submit a detailed commercial quotation...",
    value: nextSteps,
    onChange: e => setNextSteps(e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 2,
      mb: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    variant: "outlined",
    onClick: () => navigate('/InspectionReportView'),
    sx: {
      textTransform: 'none',
      color: '#64748b',
      borderColor: '#cbd5e1'
    }
  }, "Cancel"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    variant: "contained",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, null),
    onClick: () => handleSubmit(false),
    disabled: saving,
    sx: {
      backgroundColor: '#30368a',
      '&:hover': {
        backgroundColor: '#1e2468'
      },
      textTransform: 'none',
      px: 3
    }
  }, saving ? 'Saving...' : 'Save Report'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    variant: "contained",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Visibility__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, null),
    onClick: () => handleSubmit(true),
    disabled: saving,
    sx: {
      backgroundColor: '#0284c7',
      '&:hover': {
        backgroundColor: '#0369a1'
      },
      textTransform: 'none',
      px: 3
    }
  }, "Save & View Official Report"))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (InspectionReportForm);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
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