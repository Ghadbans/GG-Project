"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[9250],{

/***/ 39250
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(27558);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(73357);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(17532);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(10423);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(11641);
/* harmony import */ var _mui_icons_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(17809);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(84976);
/* harmony import */ var _mui_material_Tooltip__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(56655);
/* harmony import */ var _mui_material_Tooltip__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(58331);
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(11848);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(86701);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(71510);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(13561);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(32005);
var _excluded = ["className"];
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
;









var ViewTooltip = (0,_mui_material_styles__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .Ay)(_ref => {
  var className = _ref.className,
    props = _objectWithoutProperties(_ref, _excluded);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material_Tooltip__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, _extends({}, props, {
    classes: {
      popper: className
    }
  }));
})(_ref2 => {
  var theme = _ref2.theme;
  return {
    ["& .".concat(_mui_material_Tooltip__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A.tooltip)]: {
      backgroundColor: '#30368a',
      color: 'white',
      boxShadow: theme.shadows[1],
      fontSize: 11
    }
  };
});
function sortProjectsNewestFirst() {
  var list = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : [];
  return list.slice().sort((a, b) => {
    var numDiff = (Number(b === null || b === void 0 ? void 0 : b.projectNumber) || 0) - (Number(a === null || a === void 0 ? void 0 : a.projectNumber) || 0);
    if (numDiff !== 0) return numDiff;
    var tA = a !== null && a !== void 0 && a.createdAt ? new Date(a.createdAt).getTime() : 0;
    var tB = b !== null && b !== void 0 && b.createdAt ? new Date(b.createdAt).getTime() : 0;
    if (tB !== tA) return tB - tA;
    return String((b === null || b === void 0 ? void 0 : b._id) || '').localeCompare(String((a === null || a === void 0 ? void 0 : a._id) || ''));
  });
}
function getCustomerLabel(row) {
  if (!(row !== null && row !== void 0 && row.customerName)) return 'Unknown';
  if (typeof row.customerName === 'string') return row.customerName;
  return row.customerName.customerName || row.customerName.Customer || row.customerName.companyName || row.customerName.name || 'Unknown';
}
function getProjectLabel(row) {
  var _row$projectNumber;
  var cust = getCustomerLabel(row);
  var pNum = 'P-' + String((_row$projectNumber = row === null || row === void 0 ? void 0 : row.projectNumber) !== null && _row$projectNumber !== void 0 ? _row$projectNumber : '').padStart(6, '0');
  var pName = typeof (row === null || row === void 0 ? void 0 : row.projectName) === 'object' && (row === null || row === void 0 ? void 0 : row.projectName) !== null ? row.projectName.projectName || row.projectName.name || '' : String((row === null || row === void 0 ? void 0 : row.projectName) || '');
  return pName ? "".concat(cust, " | ").concat(pNum, " | ").concat(pName) : "".concat(cust, " | ").concat(pNum);
}
function ProjectNameInfo(_ref3) {
  var _user$data;
  var onId = _ref3.onId;
  var user = (0,react_redux__WEBPACK_IMPORTED_MODULE_17__/* .useSelector */ .d4)(_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_18__/* .selectCurrentUser */ .xu);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState2 = _slicedToArray(_useState, 2),
    project = _useState2[0],
    setProject = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState4 = _slicedToArray(_useState3, 2),
    hidden = _useState4[0],
    setHidden = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState6 = _slicedToArray(_useState5, 2),
    loading = _useState6[0],
    setLoading = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState8 = _slicedToArray(_useState7, 2),
    search = _useState8[0],
    setSearch = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(1),
    _useState0 = _slicedToArray(_useState9, 2),
    show2 = _useState0[0],
    setShow2 = _useState0[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var active = true;
    var fetchData = /*#__PURE__*/function () {
      var _ref4 = _asyncToGenerator(function* () {
        try {
          var _resProjects$data, _resHidden$data;
          setLoading(true);
          var _yield$Promise$all = yield Promise.all([axios__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_16__/* .ENDPOINT_URL */ .m, "/projects")), axios__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_16__/* .ENDPOINT_URL */ .m, "/hidden"))]),
            _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2),
            resProjects = _yield$Promise$all2[0],
            resHidden = _yield$Promise$all2[1];
          if (!active) return;
          // Rule 237: Sort strictly newest first (projectNumber / createdAt / _id descending)
          setProject(sortProjectsNewestFirst(((_resProjects$data = resProjects.data) === null || _resProjects$data === void 0 ? void 0 : _resProjects$data.data) || []));
          setHidden(((_resHidden$data = resHidden.data) === null || _resHidden$data === void 0 ? void 0 : _resHidden$data.data) || []);
        } catch (error) {
          console.error('Error fetching projects:', error);
        } finally {
          if (active) setLoading(false);
        }
      });
      return function fetchData() {
        return _ref4.apply(this, arguments);
      };
    }();
    fetchData();
    return () => {
      active = false;
    };
  }, []);
  var filteredRows = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => project.filter(row => !hidden.some(row2 => String(row2.idRow) === String(row._id))), [project, hidden]);
  var handleSearch = e => {
    setSearch(e.target.value);
  };
  var matchProjectSearch = (row, term) => {
    var _row$customerName, _row$customerName2, _row$customerName3;
    if (!term) return true;
    var lower = term.toLowerCase().trim();
    var pNum = row.projectNumber !== undefined && row.projectNumber !== null ? String(row.projectNumber) : '';
    var pFormatted = pNum ? ('p-' + pNum.padStart(6, '0')).toLowerCase() : '';
    var cust = getCustomerLabel(row);
    var custEmail = ((_row$customerName = row.customerName) === null || _row$customerName === void 0 ? void 0 : _row$customerName.customerEmail) || '';
    var custPhone = ((_row$customerName2 = row.customerName) === null || _row$customerName2 === void 0 ? void 0 : _row$customerName2.customerPhone) || ((_row$customerName3 = row.customerName) === null || _row$customerName3 === void 0 ? void 0 : _row$customerName3.phone) || '';
    var desc = row.description || row.projectDescription || '';
    var pName = typeof row.projectName === 'object' && row.projectName !== null ? row.projectName.projectName || row.projectName.name || '' : String(row.projectName || '');
    var status = row.status || '';
    var note = row.note || row.notes || '';
    var ref = row.ReferenceName || row.ReferenceName2 || '';
    return pName.toLowerCase().includes(lower) || desc.toLowerCase().includes(lower) || cust.toLowerCase().includes(lower) || custEmail.toLowerCase().includes(lower) || custPhone.toLowerCase().includes(lower) || status.toLowerCase().includes(lower) || note.toLowerCase().includes(lower) || ref.toLowerCase().includes(lower) || pNum.includes(lower) || pFormatted.includes(lower);
  };
  var isCeo = (user === null || user === void 0 || (_user$data = user.data) === null || _user$data === void 0 ? void 0 : _user$data.role) === 'CEO';
  var baseList = isCeo ? project : filteredRows;
  var searchedList = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => search.trim() !== '' ? baseList.filter(row => matchProjectSearch(row, search)) : baseList, [baseList, search]);

  // Rule 237: Strict MongoDB _id matching for active tab (never index or projectNumber)
  var activeId = String(onId || '');
  var mainTabValue = baseList.some(row => String(row._id) === activeId) ? activeId : false;
  var searchTabValue = searchedList.some(row => String(row._id) === activeId) ? activeId : false;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: "itemInfoContainer"
  }, show2 === 1 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      display: 'flex',
      padding: '5px',
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A, {
    variant: "h6"
  }, "All Projects")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      padding: '20px'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("p", {
    className: "btnCustomer1",
    onClick: () => setShow2(2),
    style: {
      cursor: 'pointer'
    }
  }, "Filter"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      height: 'calc(100vh - 170px)',
      overflow: 'hidden',
      overflowY: 'scroll',
      width: '100%'
    }
  }, loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      py: 4
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    size: 24
  })) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    value: mainTabValue,
    orientation: "vertical",
    sx: {
      '& .MuiTabs-indicator': {
        backgroundColor: 'white',
        height: '0px'
      }
    }
  }, baseList.map(row => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    key: row._id,
    value: String(row._id),
    label: getProjectLabel(row),
    component: react_router_dom__WEBPACK_IMPORTED_MODULE_11__/* .Link */ .N_,
    to: "/ProjectInfo/".concat(row._id),
    sx: {
      alignItems: 'flex-start',
      textAlign: 'left',
      '&.Mui-selected': {
        color: 'white',
        backgroundColor: '#30368a',
        borderRadius: '10px'
      }
    }
  }))))) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .Ay, {
    container: true,
    style: {
      alignItems: 'center',
      padding: '10px'
    },
    spacing: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .Ay, {
    item: true,
    xs: 10
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    label: "Search",
    id: "search",
    value: search,
    variant: "standard",
    onChange: handleSearch,
    fullWidth: true
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .Ay, {
    item: true,
    xs: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(ViewTooltip, {
    title: "Close",
    placement: "bottom"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    onClick: () => setShow2(1),
    style: {
      position: 'relative',
      float: 'right'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    style: {
      color: '#30368a'
    }
  }))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    style: {
      height: 'calc(100vh - 125px)',
      overflow: 'hidden',
      overflowY: 'scroll',
      width: '100%'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    value: searchTabValue,
    orientation: "vertical",
    sx: {
      '& .MuiTabs-indicator': {
        backgroundColor: '#30368a'
      }
    }
  }, searchedList.map(row => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    key: row._id,
    value: String(row._id),
    label: getProjectLabel(row),
    component: react_router_dom__WEBPACK_IMPORTED_MODULE_11__/* .Link */ .N_,
    to: "/ProjectInfo/".concat(row._id),
    sx: {
      alignItems: 'flex-start',
      textAlign: 'left',
      '&.Mui-selected': {
        color: '#30368a'
      }
    }
  }))))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ProjectNameInfo);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ }

}]);