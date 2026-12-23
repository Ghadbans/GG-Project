(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[6214],{

/***/ 59086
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
  d: "M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3m3-10H5V5h10z"
}), 'Save');

/***/ },

/***/ 36214
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(47767);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(86701);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(13561);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(73357);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(97834);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(36632);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(86531);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(82022);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(73896);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(71543);
/* harmony import */ var _mui_icons_material_ArrowBack__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(92659);
/* harmony import */ var _mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(16718);
/* harmony import */ var _mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(81730);
/* harmony import */ var _mui_icons_material_PhotoCamera__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(59086);
/* harmony import */ var _mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(98984);
/* harmony import */ var _mui_icons_material_BuildCircle__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(73553);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(32005);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(71510);
/* harmony import */ var _utils_apiCache__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(46986);
/* harmony import */ var _utils_permissionUtils__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(13266);
/* harmony import */ var _utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(61667);
/* harmony import */ var _utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(83017);
/* harmony import */ var _utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_30___default = /*#__PURE__*/__webpack_require__.n(_utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_30__);
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
;

















var CATEGORY_OPTIONS = [{
  value: 'maintenance',
  label: 'Maintenance Order (M-)'
}, {
  value: 'project',
  label: 'Project (P-)'
}, {
  value: 'invoice',
  label: 'Invoice (INV-)'
}, {
  value: 'other',
  label: 'Others (Shop / Vehicle Prep / Standby / Unscheduled)'
}];
var PROGRESS_STATUS_OPTIONS = ['Completed', 'In Progress', 'Needs Follow-up / Parts', 'Rescheduled'];
var createEmptyEntry = () => ({
  category: 'maintenance',
  linkedRecordId: null,
  linkedRecordNumber: '',
  customerId: null,
  customerName: '',
  workDone: '',
  progressStatus: 'In Progress',
  materialsNote: '',
  photos: []
});
function TechnicianDailyReportForm() {
  var _user$data, _user$data2, _user$data4, _user$data6;
  var navigate = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_1__/* .useNavigate */ .Zp)();
  var _useParams = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_1__/* .useParams */ .g)(),
    id = _useParams.id;
  var isEditing = Boolean(id);
  var user = (0,react_redux__WEBPACK_IMPORTED_MODULE_4__/* .useSelector */ .d4)(_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_25__/* .selectCurrentUser */ .xu);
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
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState8 = _slicedToArray(_useState7, 2),
    employees = _useState8[0],
    setEmployees = _useState8[1];
  var readTopBarBranch = () => {
    var saved = localStorage.getItem('selectedBranch');
    return saved && saved !== 'ALL' && saved !== 'All' ? saved : 'HQ';
  };
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(dayjs__WEBPACK_IMPORTED_MODULE_3___default()().format('YYYY-MM-DD')),
    _useState0 = _slicedToArray(_useState9, 2),
    reportDate = _useState0[0],
    setReportDate = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(readTopBarBranch),
    _useState10 = _slicedToArray(_useState1, 2),
    branch = _useState10[0],
    setBranch = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState12 = _slicedToArray(_useState11, 2),
    technicianId = _useState12[0],
    setTechnicianId = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState14 = _slicedToArray(_useState13, 2),
    technicianName = _useState14[0],
    setTechnicianName = _useState14[1];
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([createEmptyEntry()]),
    _useState16 = _slicedToArray(_useState15, 2),
    entries = _useState16[0],
    setEntries = _useState16[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var onStorage = e => {
      if (!e || e.key === 'selectedBranch') {
        if (!isEditing) setBranch(readTopBarBranch());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [isEditing]);
  var _useState17 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      maintenance: [],
      project: [],
      invoice: []
    }),
    _useState18 = _slicedToArray(_useState17, 2),
    activeJobs = _useState18[0],
    setActiveJobs = _useState18[1];
  var _useState19 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState20 = _slicedToArray(_useState19, 2),
    loadingJobs = _useState20[0],
    setLoadingJobs = _useState20[1];
  var _useState21 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(isEditing),
    _useState22 = _slicedToArray(_useState21, 2),
    loading = _useState22[0],
    setLoading = _useState22[1];
  var _useState23 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState24 = _slicedToArray(_useState23, 2),
    saving = _useState24[0],
    setSaving = _useState24[1];
  var _useState25 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState26 = _slicedToArray(_useState25, 2),
    errorMessage = _useState26[0],
    setErrorMessage = _useState26[1];
  var _useState27 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState28 = _slicedToArray(_useState27, 2),
    successMessage = _useState28[0],
    setSuccessMessage = _useState28[1];

  // Hoisted PaperComponent per Rules 183/188/189
  var AutocompletePaper = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(props => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, _extends({
    elevation: 4
  }, props)), []);
  var userName = (user === null || user === void 0 || (_user$data = user.data) === null || _user$data === void 0 ? void 0 : _user$data.userName) || '';
  var userRoleUpper = String((user === null || user === void 0 || (_user$data2 = user.data) === null || _user$data2 === void 0 ? void 0 : _user$data2.role) || '').trim().toUpperCase();
  var isElevatedAdmin = userName === 'GG' || userRoleUpper === 'CEO' || userRoleUpper === 'ADMIN';

  // Load Grant Access, real Company Branches, and Employees (for admin selector)
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var active = true;
    var loadMeta = /*#__PURE__*/function () {
      var _ref = _asyncToGenerator(function* () {
        try {
          var _grantRes$data, _profileRes$data, _empRes$data;
          var storedUserId = localStorage.getItem('user');
          var _yield$Promise$all = yield Promise.all([(0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_27__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_26__/* .ENDPOINT_URL */ .m, "/grantAccess")).catch(() => ({
              data: {
                data: []
              }
            })), (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_27__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_26__/* .ENDPOINT_URL */ .m, "/companyProfile")).catch(() => ({
              data: {
                data: []
              }
            })), isElevatedAdmin ? (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_27__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_26__/* .ENDPOINT_URL */ .m, "/employee")).catch(() => ({
              data: {
                data: []
              }
            })) : Promise.resolve({
              data: {
                data: []
              }
            })]),
            _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 3),
            grantRes = _yield$Promise$all2[0],
            profileRes = _yield$Promise$all2[1],
            empRes = _yield$Promise$all2[2];
          if (!active) return;
          var list = (grantRes === null || grantRes === void 0 || (_grantRes$data = grantRes.data) === null || _grantRes$data === void 0 ? void 0 : _grantRes$data.data) || [];
          var matched = list.find(row => {
            var _user$data3;
            return row.userID === ((user === null || user === void 0 || (_user$data3 = user.data) === null || _user$data3 === void 0 ? void 0 : _user$data3.id) || storedUserId) || (row.employeeName || '').trim().toLowerCase() === userName.trim().toLowerCase();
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
          var empList = Array.isArray(empRes === null || empRes === void 0 || (_empRes$data = empRes.data) === null || _empRes$data === void 0 ? void 0 : _empRes$data.data) ? empRes.data.data : [];
          setEmployees(empList);
        } catch (err) {
          console.error('Error loading TDR metadata:', err);
          if (active) setCompanyBranches([{
            branchId: 'HQ',
            branchName: 'HEADQUARTERS'
          }]);
        } finally {
          if (active) setAccessLoaded(true);
        }
      });
      return function loadMeta() {
        return _ref.apply(this, arguments);
      };
    }();
    loadMeta();
    return () => {
      active = false;
    };
  }, [user === null || user === void 0 || (_user$data4 = user.data) === null || _user$data4 === void 0 ? void 0 : _user$data4.id, userName, isElevatedAdmin]);
  var tdrPerms = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => (0,_utils_permissionUtils__WEBPACK_IMPORTED_MODULE_28__/* .getTechnicianDailyReportPermissions */ .yC)((user === null || user === void 0 ? void 0 : user.data) || user, grantAccessDoc), [user, grantAccessDoc]);
  var canSaveReport = isEditing ? tdrPerms.canEdit : tdrPerms.canCreate;

  // Dynamic real branches scoped to user's assigned branches (no hardcoded branches)
  var allowedBranches = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    var allBranches = companyBranches.length > 0 ? companyBranches : [{
      branchId: 'HQ',
      branchName: 'HEADQUARTERS'
    }];
    if (userName === 'GG') return allBranches;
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
    if (isElevatedAdmin) return allBranches;
    var saved = localStorage.getItem('selectedBranch');
    var fallbackId = saved && saved !== 'ALL' && saved !== 'All' ? saved : allBranches[0].branchId;
    var found = allBranches.find(b => b.branchId === fallbackId || b.branchName === fallbackId);
    return found ? [found] : [allBranches[0]];
  }, [companyBranches, grantAccessDoc, userName, isElevatedAdmin]);

  // Auto-fill Technician & Branch on Create
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!isEditing && userName) {
      setTechnicianName(prev => prev || userName);
      setTechnicianId(prev => {
        var _user$data5;
        return prev || (user === null || user === void 0 || (_user$data5 = user.data) === null || _user$data5 === void 0 ? void 0 : _user$data5.id) || null;
      });
    }
  }, [isEditing, userName, user === null || user === void 0 || (_user$data6 = user.data) === null || _user$data6 === void 0 ? void 0 : _user$data6.id]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!accessLoaded || allowedBranches.length === 0) return;
    setBranch(prev => {
      if (isEditing && prev) return prev;
      var topBar = readTopBarBranch();
      var topBarValid = allowedBranches.some(b => b.branchId === topBar);
      if (topBarValid) return topBar;
      return allowedBranches[0].branchId;
    });
  }, [accessLoaded, allowedBranches, isEditing]);

  // Load existing report if editing
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!isEditing || !id) return;
    var active = true;
    var fetchReport = /*#__PURE__*/function () {
      var _ref2 = _asyncToGenerator(function* () {
        try {
          var _res$data;
          setLoading(true);
          var res = yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_26__/* .ENDPOINT_URL */ .m, "/technician-daily-reports/").concat(id));
          if (!active) return;
          var data = res === null || res === void 0 || (_res$data = res.data) === null || _res$data === void 0 ? void 0 : _res$data.data;
          if (data) {
            setReportDate(data.reportDate ? dayjs__WEBPACK_IMPORTED_MODULE_3___default()(data.reportDate).format('YYYY-MM-DD') : dayjs__WEBPACK_IMPORTED_MODULE_3___default()().format('YYYY-MM-DD'));
            setBranch(data.branch || data.branchId || 'HQ');
            setTechnicianId(data.technicianId || null);
            setTechnicianName(data.technicianName || '');
            setEntries(Array.isArray(data.entries) && data.entries.length > 0 ? data.entries.map(e => ({
              category: e.category || 'other',
              linkedRecordId: e.linkedRecordId || null,
              linkedRecordNumber: e.linkedRecordNumber || '',
              customerId: e.customerId || null,
              customerName: e.customerName || '',
              workDone: e.workDone || '',
              progressStatus: e.progressStatus || 'In Progress',
              materialsNote: e.materialsNote || '',
              photos: Array.isArray(e.photos) ? e.photos : []
            })) : [createEmptyEntry()]);
          }
        } catch (err) {
          var _err$response;
          if (active) setErrorMessage((err === null || err === void 0 || (_err$response = err.response) === null || _err$response === void 0 || (_err$response = _err$response.data) === null || _err$response === void 0 ? void 0 : _err$response.error) || 'Failed to load daily report.');
        } finally {
          if (active) setLoading(false);
        }
      });
      return function fetchReport() {
        return _ref2.apply(this, arguments);
      };
    }();
    fetchReport();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  // Fetch branch-scoped active-only jobs whenever branch or technician changes
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!accessLoaded || !branch) return;
    var active = true;
    var fetchActiveJobs = /*#__PURE__*/function () {
      var _ref3 = _asyncToGenerator(function* () {
        try {
          var _res$data2;
          setLoadingJobs(true);
          var params = new URLSearchParams();
          params.set('branch', branch);
          if (technicianName && technicianName.trim()) {
            params.set('technicianName', technicianName.trim());
          }
          var res = yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_26__/* .ENDPOINT_URL */ .m, "/technician-daily-reports/active-jobs?").concat(params.toString()));
          if (active && res !== null && res !== void 0 && (_res$data2 = res.data) !== null && _res$data2 !== void 0 && _res$data2.data) {
            setActiveJobs({
              maintenance: Array.isArray(res.data.data.maintenance) ? res.data.data.maintenance : [],
              project: Array.isArray(res.data.data.project) ? res.data.data.project : [],
              invoice: Array.isArray(res.data.data.invoice) ? res.data.data.invoice : []
            });
          }
        } catch (err) {
          console.error('Error fetching active jobs for TDR:', err);
        } finally {
          if (active) setLoadingJobs(false);
        }
      });
      return function fetchActiveJobs() {
        return _ref3.apply(this, arguments);
      };
    }();
    fetchActiveJobs();
    return () => {
      active = false;
    };
  }, [accessLoaded, branch, technicianName]);
  var employeeOptions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    var allowed = (0,_utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_30__.filterActiveEmployees)(employees, isEditing ? [technicianId, technicianName] : []);
    return allowed.map(e => ({
      _id: e._id,
      name: String(e.employeeName || '').trim(),
      department: String(e.department || '').trim()
    })).filter(e => e.name);
  }, [employees, isEditing, technicianId, technicianName]);
  var handleEntryChange = (idx, field, value) => {
    setEntries(prev => prev.map((entry, i) => {
      if (i !== idx) return entry;
      if (field === 'category') {
        return _objectSpread(_objectSpread({}, entry), {}, {
          category: value,
          linkedRecordId: null,
          linkedRecordNumber: '',
          customerId: value === 'other' ? null : entry.customerId,
          customerName: value === 'other' ? '' : entry.customerName
        });
      }
      return _objectSpread(_objectSpread({}, entry), {}, {
        [field]: value
      });
    }));
  };
  var handleSelectLinkedJob = (idx, jobOption) => {
    setEntries(prev => prev.map((entry, i) => {
      if (i !== idx) return entry;
      if (!jobOption) {
        return _objectSpread(_objectSpread({}, entry), {}, {
          linkedRecordId: null,
          linkedRecordNumber: '',
          customerId: null,
          customerName: ''
        });
      }
      return _objectSpread(_objectSpread({}, entry), {}, {
        linkedRecordId: jobOption._id || null,
        linkedRecordNumber: jobOption.recordNumber || '',
        customerId: jobOption.customerId || null,
        customerName: jobOption.customerName || ''
      });
    }));
  };
  var handleAddEntry = () => {
    setEntries(prev => [...prev, createEmptyEntry()]);
  };
  var handleRemoveEntry = idx => {
    setEntries(prev => prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx));
  };
  var handlePhotoUpload = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(function* (idx, fileList) {
      if (!fileList || fileList.length === 0) return;
      setErrorMessage('');
      try {
        var compressedList = [];
        for (var file of Array.from(fileList)) {
          var dataUrl = yield (0,_utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_29__/* .compressImageFile */ .QZ)(file, 1400, 0.78);
          if (dataUrl) compressedList.push(dataUrl);
        }
        if (compressedList.length > 0) {
          setEntries(prev => prev.map((entry, i) => i === idx ? _objectSpread(_objectSpread({}, entry), {}, {
            photos: [...(entry.photos || []), ...compressedList]
          }) : entry));
        }
      } catch (err) {
        setErrorMessage((err === null || err === void 0 ? void 0 : err.message) || 'Failed to compress selected image(s).');
      }
    });
    return function handlePhotoUpload(_x, _x2) {
      return _ref4.apply(this, arguments);
    };
  }();
  var handleRemovePhoto = (entryIdx, photoIdx) => {
    setEntries(prev => prev.map((entry, i) => i === entryIdx ? _objectSpread(_objectSpread({}, entry), {}, {
      photos: (entry.photos || []).filter((_, pIdx) => pIdx !== photoIdx)
    }) : entry));
  };
  var handleSubmit = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(function* (e) {
      e.preventDefault();
      setErrorMessage('');
      setSuccessMessage('');
      if (!canSaveReport) {
        setErrorMessage('You do not have permission to save Technician Daily Reports.');
        return;
      }
      for (var i = 0; i < entries.length; i++) {
        if (!String(entries[i].workDone || '').trim()) {
          setErrorMessage("Job Entry #".concat(i + 1, ": Please describe the work done."));
          return;
        }
        if (entries[i].category !== 'other' && !entries[i].linkedRecordId) {
          setErrorMessage("Job Entry #".concat(i + 1, ": Please select an active ").concat(entries[i].category, " record or switch Category to Others."));
          return;
        }
      }
      var payload = {
        reportDate,
        branch,
        technicianId: technicianId || undefined,
        technicianName: technicianName || userName,
        entries: entries.map(entry => ({
          category: entry.category,
          linkedRecordId: entry.category === 'other' ? null : entry.linkedRecordId,
          linkedRecordNumber: entry.category === 'other' ? '' : entry.linkedRecordNumber,
          customerId: entry.customerId || null,
          customerName: entry.customerName || '',
          workDone: String(entry.workDone || '').trim(),
          progressStatus: entry.progressStatus || 'In Progress',
          materialsNote: String(entry.materialsNote || '').trim(),
          photos: Array.isArray(entry.photos) ? entry.photos : []
        }))
      };
      try {
        setSaving(true);
        if (isEditing) {
          yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.put("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_26__/* .ENDPOINT_URL */ .m, "/technician-daily-reports/").concat(id), payload);
          setSuccessMessage('Technician Daily Report updated successfully.');
        } else {
          yield axios__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_26__/* .ENDPOINT_URL */ .m, "/technician-daily-reports"), payload);
          setSuccessMessage('Technician Daily Report submitted successfully.');
        }
        setTimeout(() => navigate('/TechnicianDailyReportView'), 600);
      } catch (err) {
        var _err$response2;
        setErrorMessage((err === null || err === void 0 || (_err$response2 = err.response) === null || _err$response2 === void 0 || (_err$response2 = _err$response2.data) === null || _err$response2 === void 0 ? void 0 : _err$response2.error) || 'Failed to save Technician Daily Report.');
      } finally {
        setSaving(false);
      }
    });
    return function handleSubmit(_x3) {
      return _ref5.apply(this, arguments);
    };
  }();
  var handleBack = () => {
    if (window.opener && window.history.length <= 1) {
      window.close();
    } else {
      navigate('/TechnicianDailyReportView');
    }
  };
  if (loading || !accessLoaded) {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh'
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, null));
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    sx: {
      minHeight: '100vh',
      bgcolor: '#f4f6f8',
      py: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    maxWidth: "lg"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 2,
      flexWrap: 'wrap',
      gap: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      gap: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    variant: "outlined",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_ArrowBack__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, null),
    onClick: handleBack
  }, "Back"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_BuildCircle__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    sx: {
      color: '#30368a',
      fontSize: 28
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "h5",
    sx: {
      fontWeight: 700,
      color: '#1e293b'
    }
  }, isEditing ? 'Edit Technician Daily Report' : 'New Technician Daily Report'))), !canSaveReport && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    severity: "error",
    sx: {
      mb: 2
    }
  }, "You do not have Grant Access permission to ", isEditing ? 'edit' : 'create', " Technician Daily Reports."), errorMessage && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    severity: "error",
    sx: {
      mb: 2
    },
    onClose: () => setErrorMessage('')
  }, errorMessage), successMessage && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    severity: "success",
    sx: {
      mb: 2
    }
  }, successMessage), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("form", {
    onSubmit: handleSubmit
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      p: 3,
      mb: 3,
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "subtitle1",
    sx: {
      fontWeight: 700,
      color: '#30368a',
      mb: 2
    }
  }, "Report Header"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    label: "Report Date",
    type: "date",
    fullWidth: true,
    size: "small",
    required: true,
    value: reportDate,
    onChange: e => setReportDate(e.target.value),
    InputLabelProps: {
      shrink: true
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, isElevatedAdmin && employeeOptions.length > 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    size: "small",
    PaperComponent: AutocompletePaper,
    options: employeeOptions,
    getOptionLabel: opt => typeof opt === 'string' ? opt : opt.name,
    value: employeeOptions.find(e => e.name.toLowerCase() === String(technicianName || '').toLowerCase()) || null,
    onChange: (e, val) => {
      var _user$data7;
      setTechnicianName(val ? val.name : userName);
      setTechnicianId(val ? val._id : (user === null || user === void 0 || (_user$data7 = user.data) === null || _user$data7 === void 0 ? void 0 : _user$data7.id) || null);
    },
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, _extends({}, params, {
      label: "Technician",
      required: true
    }))
  }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    label: "Technician",
    fullWidth: true,
    size: "small",
    value: technicianName || userName,
    InputProps: {
      readOnly: true
    },
    helperText: "Auto-locked to logged-in technician"
  })))), entries.map((entry, idx) => {
    var jobOptions = entry.category === 'maintenance' ? activeJobs.maintenance : entry.category === 'project' ? activeJobs.project : entry.category === 'invoice' ? activeJobs.invoice : [];
    var selectedJobOption = entry.linkedRecordId ? jobOptions.find(j => String(j._id) === String(entry.linkedRecordId)) || {
      _id: entry.linkedRecordId,
      recordNumber: entry.linkedRecordNumber,
      customerId: entry.customerId,
      customerName: entry.customerName,
      summary: '',
      status: 'Linked'
    } : null;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
      key: idx,
      sx: {
        p: 3,
        mb: 2.5,
        borderRadius: 2,
        borderLeft: '4px solid #30368a'
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 2
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        alignItems: 'center',
        gap: 1
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      label: "Job #".concat(idx + 1),
      size: "small",
      color: "primary",
      sx: {
        bgcolor: '#30368a'
      }
    }), entry.linkedRecordNumber && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
      label: "Linked: ".concat(entry.linkedRecordNumber),
      size: "small",
      variant: "outlined",
      color: "primary"
    })), entries.length > 1 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      color: "error",
      size: "small",
      onClick: () => handleRemoveEntry(idx),
      title: "Remove Job Entry"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
      fontSize: "small"
    }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
      container: true,
      spacing: 2
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
      item: true,
      xs: 12,
      sm: 4
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
      select: true,
      label: "Job Category",
      fullWidth: true,
      size: "small",
      value: entry.category,
      onChange: e => handleEntryChange(idx, 'category', e.target.value)
    }, CATEGORY_OPTIONS.map(opt => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
      key: opt.value,
      value: opt.value
    }, opt.label)))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
      item: true,
      xs: 12,
      sm: 8
    }, entry.category === 'other' ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
      label: "Client / Location / Context (Optional)",
      fullWidth: true,
      size: "small",
      placeholder: "e.g. Workshop, Vehicle Prep, Standby, Unscheduled Visit...",
      value: entry.customerName,
      onChange: e => handleEntryChange(idx, 'customerName', e.target.value)
    }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
      size: "small",
      PaperComponent: AutocompletePaper,
      loading: loadingJobs,
      options: jobOptions,
      value: selectedJobOption,
      isOptionEqualToValue: (opt, val) => String(opt === null || opt === void 0 ? void 0 : opt._id) === String(val === null || val === void 0 ? void 0 : val._id),
      getOptionLabel: opt => {
        if (!opt) return '';
        var parts = [opt.recordNumber, opt.customerName, opt.summary].filter(Boolean);
        return "".concat(parts.join(' — ')).concat(opt.status ? " [".concat(opt.status, "]") : '');
      },
      onChange: (e, val) => handleSelectLinkedJob(idx, val),
      noOptionsText: loadingJobs ? 'Loading active jobs...' : "No active ".concat(entry.category, " records found in branch ").concat(branch),
      renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, _extends({}, params, {
        label: entry.category === 'maintenance' ? 'Active Assigned Maintenance Order (OPEN / PENDING / RESCHEDULED)' : entry.category === 'project' ? 'Active Project (ON-GOING / PENDING)' : 'Active Invoice (SENT / PENDING)',
        required: true
      }))
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
      item: true,
      xs: 12,
      sm: 8
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
      label: "Work Done Today",
      fullWidth: true,
      multiline: true,
      minRows: 3,
      required: true,
      placeholder: "Describe the exact technical work performed, tests run, or site progress...",
      value: entry.workDone,
      onChange: e => handleEntryChange(idx, 'workDone', e.target.value)
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
      item: true,
      xs: 12,
      sm: 4
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
      select: true,
      label: "Progress Status",
      fullWidth: true,
      size: "small",
      value: entry.progressStatus,
      onChange: e => handleEntryChange(idx, 'progressStatus', e.target.value),
      sx: {
        mb: 2
      }
    }, PROGRESS_STATUS_OPTIONS.map(st => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
      key: st,
      value: st
    }, st))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
      label: "Materials Used / Note (Optional)",
      fullWidth: true,
      size: "small",
      multiline: true,
      minRows: 2,
      placeholder: "Free-text note only (does NOT deduct stock)",
      value: entry.materialsNote,
      onChange: e => handleEntryChange(idx, 'materialsNote', e.target.value)
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .Ay, {
      item: true,
      xs: 12
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
      sx: {
        my: 1
      }
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        flexWrap: 'wrap',
        mt: 1
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
      variant: "outlined",
      component: "label",
      size: "small",
      startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_PhotoCamera__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, null)
    }, "Add Work Photos", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("input", {
      type: "file",
      accept: "image/*",
      capture: "environment",
      multiple: true,
      hidden: true,
      onChange: e => {
        handlePhotoUpload(idx, e.target.files);
        e.target.value = '';
      }
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
      variant: "caption",
      color: "text.secondary"
    }, "Photos are compressed automatically. Linking a job here never alters its status, stock, or financials.")), Array.isArray(entry.photos) && entry.photos.length > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        gap: 1.5,
        flexWrap: 'wrap',
        mt: 1.5
      }
    }, entry.photos.map((photoUrl, pIdx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
      key: pIdx,
      sx: {
        position: 'relative',
        width: 96,
        height: 96,
        borderRadius: 1.5,
        overflow: 'hidden',
        border: '1px solid #cbd5e1'
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("img", {
      src: (0,_utils_inspectionPhotoUtils__WEBPACK_IMPORTED_MODULE_29__/* .resolveInspectionPhotoUrl */ .sF)(photoUrl),
      alt: "Job ".concat(idx + 1, " Photo ").concat(pIdx + 1),
      style: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
      }
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
      size: "small",
      onClick: () => handleRemovePhoto(idx, pIdx),
      sx: {
        position: 'absolute',
        top: 2,
        right: 2,
        bgcolor: 'rgba(255,255,255,0.88)',
        color: '#dc2626',
        p: 0.3
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
      sx: {
        fontSize: 16
      }
    }))))))));
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 2,
      mt: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    variant: "outlined",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, null),
    onClick: handleAddEntry
  }, "Add Another Job Entry"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    type: "submit",
    variant: "contained",
    disabled: saving || !canSaveReport,
    startIcon: saving ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
      size: 18,
      color: "inherit"
    }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, null),
    sx: {
      bgcolor: '#30368a',
      '&:hover': {
        bgcolor: '#23286b'
      },
      px: 4
    }
  }, saving ? 'Saving...' : isEditing ? 'Update Daily Report' : 'Submit Daily Report')))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (TechnicianDailyReportForm);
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

/***/ },

/***/ 61667
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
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