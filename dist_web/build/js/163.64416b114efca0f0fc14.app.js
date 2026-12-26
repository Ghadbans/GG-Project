"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[163],{

/***/ 2882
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
var _default = exports.A = (0, _createSvgIcon.default)([/*#__PURE__*/(0, _jsxRuntime.jsx)("path", {
  d: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2M12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8"
}, "0"), /*#__PURE__*/(0, _jsxRuntime.jsx)("path", {
  d: "M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z"
}, "1")], 'AccessTime');

/***/ },

/***/ 10364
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
  d: "M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4m8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7"
}), 'MyLocation');

/***/ },

/***/ 21861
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
  d: "M9.5 6.5v3h-3v-3zM11 5H5v6h6zm-1.5 9.5v3h-3v-3zM11 13H5v6h6zm6.5-6.5v3h-3v-3zM19 5h-6v6h6zm-6 8h1.5v1.5H13zm1.5 1.5H16V16h-1.5zM16 13h1.5v1.5H16zm-3 3h1.5v1.5H13zm1.5 1.5H16V19h-1.5zM16 16h1.5v1.5H16zm1.5-1.5H19V16h-1.5zm0 3H19V19h-1.5zM22 7h-2V4h-3V2h5zm0 15v-5h-2v3h-3v2zM2 22h5v-2H4v-3H2zM2 2v5h2V4h3V2z"
}), 'QrCodeScanner');

/***/ },

/***/ 40163
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(47767);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(13561);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(86701);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var uuid__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(33829);
/* harmony import */ var react_toastify__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(99571);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(14519);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(8532);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(97834);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(73357);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(36632);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(30995);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(14977);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(37636);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(82022);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(71543);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(77037);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(46831);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(22477);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(58763);
/* harmony import */ var _mui_material_AppBar__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(89828);
/* harmony import */ var _mui_icons_material_ArrowBack__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(92659);
/* harmony import */ var _mui_icons_material_QrCodeScanner__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(21861);
/* harmony import */ var _mui_icons_material_MyLocation__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(10364);
/* harmony import */ var _mui_icons_material_Login__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(28800);
/* harmony import */ var _mui_icons_material_Logout__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(45423);
/* harmony import */ var _mui_icons_material_CheckCircle__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(20889);
/* harmony import */ var _mui_icons_material_AccessTime__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(2882);
/* harmony import */ var _mui_icons_material_Refresh__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(42702);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(71510);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(32005);
/* harmony import */ var _utils_isMobile__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(2650);
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
;



















var DEVICE_ID_KEY = 'gg_attendance_device_id';
function getOrCreateDeviceId() {
  try {
    var existing = localStorage.getItem(DEVICE_ID_KEY);
    if (!existing || existing.length < 8) {
      existing = "gg-dev-".concat((0,uuid__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A)());
      localStorage.setItem(DEVICE_ID_KEY, existing);
    }
    return existing;
  } catch (_unused) {
    return "gg-dev-".concat(Date.now());
  }
}
function haversineMeters(lat1, lng1, lat2, lng2) {
  var toRad = deg => deg * Math.PI / 180;
  var R = 6371000;
  var dLat = toRad(lat2 - lat1);
  var dLng = toRad(lng2 - lng1);
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}
function formatLubumbashiClock(utcMs) {
  var shifted = new Date(utcMs + 2 * 60 * 60 * 1000);
  var hh = String(shifted.getUTCHours()).padStart(2, '0');
  var mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  var ss = String(shifted.getUTCSeconds()).padStart(2, '0');
  return "".concat(hh, ":").concat(mm, ":").concat(ss);
}
function captureSingleGpsFix() {
  return _captureSingleGpsFix.apply(this, arguments);
}
/**
 * Takes up to 3 rapid high-accuracy GPS readings and picks the best fix (lowest accuracy).
 */
function _captureSingleGpsFix() {
  _captureSingleGpsFix = _asyncToGenerator(function* () {
    var isCapacitorNative = typeof window !== 'undefined' && window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform();
    if (isCapacitorNative) {
      try {
        var _yield$import2 = yield __webpack_require__.e(/* import() */ 7149).then(__webpack_require__.bind(__webpack_require__, 77149)),
          Geolocation = _yield$import2.Geolocation;
        var perm = yield Geolocation.checkPermissions();
        if (perm.location !== 'granted') {
          yield Geolocation.requestPermissions();
        }
        var pos = yield Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 0
        });
        return {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        };
      } catch (capErr) {
        // Fallback to browser navigator.geolocation if Capacitor plugin fails
      }
    }
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('GPS Geolocation is not supported on this device.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(pos => resolve({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy
      }), err => reject(new Error((err === null || err === void 0 ? void 0 : err.message) || 'Unable to read GPS location. Enable Location Services.')), {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0
      });
    });
  });
  return _captureSingleGpsFix.apply(this, arguments);
}
function captureBestGpsFix() {
  return _captureBestGpsFix.apply(this, arguments);
}
function _captureBestGpsFix() {
  _captureBestGpsFix = _asyncToGenerator(function* () {
    var best = null;
    var lastError = null;
    for (var i = 0; i < 3; i += 1) {
      try {
        var fix = yield captureSingleGpsFix();
        if (!best || (Number(fix.accuracy) || 9999) < (Number(best.accuracy) || 9999)) {
          best = fix;
        }
        if (best && Number(best.accuracy) <= 18) break;
        if (i < 2) {
          yield new Promise(r => setTimeout(r, 700));
        }
      } catch (err) {
        lastError = err;
      }
    }
    if (!best) throw lastError || new Error('Unable to acquire GPS signal.');
    return best;
  });
  return _captureBestGpsFix.apply(this, arguments);
}
function SelfServiceAttendance() {
  var _user$data2, _branchCfg$gpsAccurac;
  var navigate = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_1__/* .useNavigate */ .Zp)();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_2__/* .useDispatch */ .wA)();
  var user = (0,react_redux__WEBPACK_IMPORTED_MODULE_2__/* .useSelector */ .d4)(_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_37__/* .selectCurrentUser */ .xu);
  var isMobile = (0,_utils_isMobile__WEBPACK_IMPORTED_MODULE_38__/* .useIsMobile */ .al)();
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState2 = _slicedToArray(_useState, 2),
    loading = _useState2[0],
    setLoading = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState4 = _slicedToArray(_useState3, 2),
    statusData = _useState4[0],
    setStatusData = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState6 = _slicedToArray(_useState5, 2),
    serverOffsetMs = _useState6[0],
    setServerOffsetMs = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('--:--:--'),
    _useState8 = _slicedToArray(_useState7, 2),
    clockText = _useState8[0],
    setClockText = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState0 = _slicedToArray(_useState9, 2),
    gpsFix = _useState0[0],
    setGpsFix = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState10 = _slicedToArray(_useState1, 2),
    gpsLoading = _useState10[0],
    setGpsLoading = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState12 = _slicedToArray(_useState11, 2),
    gpsError = _useState12[0],
    setGpsError = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState14 = _slicedToArray(_useState13, 2),
    note = _useState14[0],
    setNote = _useState14[1];
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState16 = _slicedToArray(_useState15, 2),
    submitting = _useState16[0],
    setSubmitting = _useState16[1];

  // QR Scanner Modal
  var _useState17 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState18 = _slicedToArray(_useState17, 2),
    scannerOpen = _useState18[0],
    setScannerOpen = _useState18[1];
  var _useState19 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('check-in'),
    _useState20 = _slicedToArray(_useState19, 2),
    pendingAction = _useState20[0],
    setPendingAction = _useState20[1]; // 'check-in' | 'check-out'
  var _useState21 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState22 = _slicedToArray(_useState21, 2),
    scannerError = _useState22[0],
    setScannerError = _useState22[1];
  var html5QrRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var scanHandledRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(false);
  var deviceId = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(getOrCreateDeviceId()).current;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var _user$data;
    var storesUserId = localStorage.getItem('user');
    if (!storesUserId) {
      navigate('/');
      return;
    }
    if (!(user !== null && user !== void 0 && (_user$data = user.data) !== null && _user$data !== void 0 && _user$data.userName)) {
      axios__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_36__/* .ENDPOINT_URL */ .m, "/get-employeeuser/").concat(storesUserId)).then(res => {
        var _res$data;
        var d = res === null || res === void 0 || (_res$data = res.data) === null || _res$data === void 0 ? void 0 : _res$data.data;
        if (d) {
          dispatch((0,_features_auth_authSlice__WEBPACK_IMPORTED_MODULE_37__/* .setUser */ .gV)({
            userName: d.employeeName,
            role: d.role,
            id: d._id
          }));
        }
      }).catch(() => {});
    }
  }, [dispatch, navigate, user === null || user === void 0 || (_user$data2 = user.data) === null || _user$data2 === void 0 ? void 0 : _user$data2.userName]);
  var fetchStatus = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(/*#__PURE__*/_asyncToGenerator(function* () {
    setLoading(true);
    try {
      var _res$data2;
      var res = yield axios__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_36__/* .ENDPOINT_URL */ .m, "/self-attendance/status"));
      var d = (res === null || res === void 0 || (_res$data2 = res.data) === null || _res$data2 === void 0 ? void 0 : _res$data2.data) || null;
      setStatusData(d);
      if (d !== null && d !== void 0 && d.serverTimeIso) {
        var offset = new Date(d.serverTimeIso).getTime() - Date.now();
        setServerOffsetMs(offset);
        setClockText(formatLubumbashiClock(Date.now() + offset));
      }
    } catch (err) {
      var _err$response;
      react_toastify__WEBPACK_IMPORTED_MODULE_6__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response = err.response) === null || _err$response === void 0 || (_err$response = _err$response.data) === null || _err$response === void 0 ? void 0 : _err$response.message) || 'Failed to load attendance status.');
    } finally {
      setLoading(false);
    }
  }), []);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    fetchStatus();
  }, [fetchStatus]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var t = setInterval(() => {
      setClockText(formatLubumbashiClock(Date.now() + serverOffsetMs));
    }, 1000);
    return () => clearInterval(t);
  }, [serverOffsetMs]);
  var refreshGps = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(/*#__PURE__*/_asyncToGenerator(function* () {
    setGpsLoading(true);
    setGpsError('');
    try {
      var fix = yield captureBestGpsFix();
      setGpsFix(fix);
      if (Number(fix.accuracy) > 80) {
        setGpsError("GPS accuracy is low (\xB1".concat(Math.round(fix.accuracy), "m > 80m). Move closer to the entrance/window and tap Refresh GPS."));
      }
      return fix;
    } catch (err) {
      var msg = (err === null || err === void 0 ? void 0 : err.message) || 'Unable to acquire GPS location.';
      setGpsError(msg);
      return null;
    } finally {
      setGpsLoading(false);
    }
  }), []);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    refreshGps();
  }, [refreshGps]);
  var stopScanner = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(/*#__PURE__*/_asyncToGenerator(function* () {
    var inst = html5QrRef.current;
    html5QrRef.current = null;
    if (inst) {
      try {
        yield inst.stop();
      } catch (_) {}
      try {
        yield inst.clear();
      } catch (_) {}
    }
  }), []);
  var submitAttendance = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(/*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(function* (action) {
      var qrToken = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : '';
      setSubmitting(true);
      try {
        var _res$data3;
        var fix = yield refreshGps();
        if (!fix) {
          react_toastify__WEBPACK_IMPORTED_MODULE_6__/* .toast */ .oR.error('GPS location is required. Please enable High-Accuracy Location and retry.');
          return;
        }
        var endpoint = action === 'check-out' ? "".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_36__/* .ENDPOINT_URL */ .m, "/self-attendance/check-out") : "".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_36__/* .ENDPOINT_URL */ .m, "/self-attendance/check-in");
        var res = yield axios__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A.post(endpoint, {
          deviceId,
          lat: fix.lat,
          lng: fix.lng,
          accuracy: fix.accuracy,
          qrToken,
          note: note.trim()
        });
        react_toastify__WEBPACK_IMPORTED_MODULE_6__/* .toast */ .oR.success((res === null || res === void 0 || (_res$data3 = res.data) === null || _res$data3 === void 0 ? void 0 : _res$data3.message) || (action === 'check-out' ? 'Checked Out!' : 'Checked In!'));
        setNote('');
        yield fetchStatus();
      } catch (err) {
        var _err$response2;
        react_toastify__WEBPACK_IMPORTED_MODULE_6__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response2 = err.response) === null || _err$response2 === void 0 || (_err$response2 = _err$response2.data) === null || _err$response2 === void 0 ? void 0 : _err$response2.message) || 'Attendance action failed.');
      } finally {
        setSubmitting(false);
      }
    });
    return function (_x) {
      return _ref4.apply(this, arguments);
    };
  }(), [deviceId, fetchStatus, note, refreshGps]);
  var startQrScanForAction = action => {
    var _statusData$employee;
    var mode = (statusData === null || statusData === void 0 || (_statusData$employee = statusData.employee) === null || _statusData$employee === void 0 ? void 0 : _statusData$employee.attendanceMode) || 'BRANCH_STRICT';
    if (mode === 'REMOTE_FIELD') {
      submitAttendance(action, '');
      return;
    }
    scanHandledRef.current = false;
    setPendingAction(action);
    setScannerError('');
    setScannerOpen(true);
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!scannerOpen) return undefined;
    var cancelled = false;
    var timer = setTimeout(/*#__PURE__*/_asyncToGenerator(function* () {
      if (cancelled) return;
      try {
        var _yield$import = yield __webpack_require__.e(/* import() */ 8289).then(__webpack_require__.bind(__webpack_require__, 18289)),
          Html5Qrcode = _yield$import.Html5Qrcode;
        var qr = new Html5Qrcode('gg-attendance-qr-reader');
        html5QrRef.current = qr;
        yield qr.start({
          facingMode: 'environment'
        }, {
          fps: 10,
          qrbox: {
            width: 240,
            height: 240
          }
        }, /*#__PURE__*/function () {
          var _ref6 = _asyncToGenerator(function* (decodedText) {
            if (scanHandledRef.current) return;
            scanHandledRef.current = true;
            yield stopScanner();
            setScannerOpen(false);
            yield submitAttendance(pendingAction, decodedText);
          });
          return function (_x2) {
            return _ref6.apply(this, arguments);
          };
        }(), () => {});
      } catch (err) {
        setScannerError((err === null || err === void 0 ? void 0 : err.message) || 'Unable to start camera. Please allow Camera permission and retry.');
      }
    }), 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      stopScanner();
    };
  }, [pendingAction, scannerOpen, stopScanner, submitAttendance]);
  var branchCfg = (statusData === null || statusData === void 0 ? void 0 : statusData.branchConfig) || null;
  var computedDistance = gpsFix && branchCfg && Number.isFinite(Number(branchCfg.geoLat)) && Number.isFinite(Number(branchCfg.geoLng)) && branchCfg.geoLat !== null && branchCfg.geoLng !== null ? haversineMeters(gpsFix.lat, gpsFix.lng, Number(branchCfg.geoLat), Number(branchCfg.geoLng)) : null;
  var emp = (statusData === null || statusData === void 0 ? void 0 : statusData.employee) || null;
  var todayRec = (statusData === null || statusData === void 0 ? void 0 : statusData.todayRecord) || null;
  var isRemoteField = (emp === null || emp === void 0 ? void 0 : emp.attendanceMode) === 'REMOTE_FIELD';
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      minHeight: '100vh',
      bgcolor: '#f4f6fb',
      pb: 6
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .Ay, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react_toastify__WEBPACK_IMPORTED_MODULE_6__/* .ToastContainer */ .N9, {
    position: "top-center",
    autoClose: 3500
  }), !isMobile && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material_AppBar__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    position: "sticky",
    sx: {
      bgcolor: '#30368a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    color: "inherit",
    edge: "start",
    onClick: () => navigate(-1),
    sx: {
      mr: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_ArrowBack__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "h6",
    fontWeight: 700,
    sx: {
      flexGrow: 1
    }
  }, "My Attendance (Self-Service)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    color: "inherit",
    onClick: fetchStatus,
    title: "Refresh"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Refresh__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .A, null)))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, {
    maxWidth: "sm",
    sx: {
      pt: isMobile ? 1.5 : 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, {
    elevation: 0,
    sx: {
      p: 2.5,
      mb: 2,
      borderRadius: 3,
      background: 'linear-gradient(135deg, #30368a 0%, #1e40af 100%)',
      color: '#fff',
      textAlign: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 0.75,
      opacity: 0.9
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_AccessTime__WEBPACK_IMPORTED_MODULE_34__/* ["default"] */ .A, {
    fontSize: "small"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "caption",
    fontWeight: 700,
    sx: {
      letterSpacing: 0.8
    }
  }, "SERVER TIME \u2022 AFRICA/LUBUMBASHI (UTC+2)")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "h3",
    fontWeight: 800,
    sx: {
      my: 0.5,
      letterSpacing: 1
    }
  }, clockText), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "body2",
    sx: {
      opacity: 0.9
    }
  }, statusData !== null && statusData !== void 0 && statusData.lubumbashiDate ? dayjs__WEBPACK_IMPORTED_MODULE_4___default()(statusData.lubumbashiDate).format('dddd, DD MMMM YYYY') : dayjs__WEBPACK_IMPORTED_MODULE_4___default()().format('dddd, DD MMMM YYYY'))), loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      py: 6,
      textAlign: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "body2",
    color: "text.secondary",
    sx: {
      mt: 1.5
    }
  }, "Loading your attendance profile...")) : !(statusData !== null && statusData !== void 0 && statusData.linked) ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    severity: "warning",
    sx: {
      borderRadius: 2
    }
  }, (statusData === null || statusData === void 0 ? void 0 : statusData.message) || 'Your login account is not linked to an Employee record. Please ask HR to verify your Employee Name.') : !(statusData !== null && statusData !== void 0 && statusData.eligible) ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    severity: "error",
    sx: {
      borderRadius: 2
    }
  }, statusData.ineligibleReason === 'FACTORY_EXCLUDED' ? 'Factory department attendance is tracked via Block Production and is excluded from self-service check-in.' : "Self-service attendance is unavailable because your employee status is \"".concat((emp === null || emp === void 0 ? void 0 : emp.status) || 'INACTIVE', "\".")) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    spacing: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    elevation: 0,
    sx: {
      borderRadius: 3,
      border: '1px solid #e2e8f0'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "h6",
    fontWeight: 800,
    color: "#0f172a"
  }, emp.employeeName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "body2",
    color: "text.secondary"
  }, emp.department || 'Staff', " \u2022 Branch: ", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, emp.branchId))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    size: "small",
    label: isRemoteField ? 'Remote Field (GPS)' : 'Branch QR + GPS',
    color: isRemoteField ? 'secondary' : 'primary',
    sx: {
      fontWeight: 700
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    sx: {
      my: 1.5
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      p: 1.5,
      borderRadius: 2,
      bgcolor: '#f8fafc',
      border: '1px solid #e2e8f0',
      textAlign: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "caption",
    color: "text.secondary",
    fontWeight: 700
  }, "CHECK-IN"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "h6",
    fontWeight: 800,
    color: todayRec !== null && todayRec !== void 0 && todayRec.timeIn ? '#15803d' : '#94a3b8'
  }, todayRec !== null && todayRec !== void 0 && todayRec.timeIn ? dayjs__WEBPACK_IMPORTED_MODULE_4___default()(todayRec.timeIn).format('HH:mm') : 'Not Yet')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      p: 1.5,
      borderRadius: 2,
      bgcolor: '#f8fafc',
      border: '1px solid #e2e8f0',
      textAlign: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "caption",
    color: "text.secondary",
    fontWeight: 700
  }, "CHECK-OUT"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "h6",
    fontWeight: 800,
    color: todayRec !== null && todayRec !== void 0 && todayRec.timeOut ? '#1d4ed8' : '#94a3b8'
  }, todayRec !== null && todayRec !== void 0 && todayRec.timeOut ? dayjs__WEBPACK_IMPORTED_MODULE_4___default()(todayRec.timeOut).format('HH:mm') : todayRec !== null && todayRec !== void 0 && todayRec.timeIn ? 'Pending' : '—'))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    elevation: 0,
    sx: {
      borderRadius: 3,
      border: '1px solid #e2e8f0'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      gap: 0.75
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_MyLocation__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, {
    color: "primary",
    fontSize: "small"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "subtitle2",
    fontWeight: 700
  }, "GPS Location Status")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    size: "small",
    onClick: refreshGps,
    disabled: gpsLoading,
    sx: {
      textTransform: 'none',
      fontWeight: 700
    }
  }, gpsLoading ? 'Locating...' : 'Refresh GPS')), gpsError && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    severity: "warning",
    sx: {
      mb: 1,
      py: 0.5
    }
  }, gpsError), gpsFix ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    size: "small",
    label: "Accuracy: \xB1".concat(Math.round(gpsFix.accuracy || 0), "m"),
    color: Number(gpsFix.accuracy) <= 80 ? 'success' : 'error',
    variant: "outlined"
  }), !isRemoteField && computedDistance !== null && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    size: "small",
    label: "Distance to ".concat(branchCfg.branchId, ": ").concat(Math.round(computedDistance), "m (limit ").concat(branchCfg.geoRadiusMeters || 35, "m)"),
    color: computedDistance <= (branchCfg.geoRadiusMeters || 35) + Math.min(Number(gpsFix.accuracy) || 0, (_branchCfg$gpsAccurac = branchCfg.gpsAccuracyToleranceMeters) !== null && _branchCfg$gpsAccurac !== void 0 ? _branchCfg$gpsAccurac : 20) ? 'success' : 'warning'
  }), !isRemoteField && computedDistance === null && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    size: "small",
    label: "Branch GPS not configured yet",
    color: "warning"
  })) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "caption",
    color: "text.secondary"
  }, "Acquiring high-accuracy GPS fix..."))), todayRec !== null && todayRec !== void 0 && todayRec.timeIn && todayRec !== null && todayRec !== void 0 && todayRec.timeOut ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    icon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_CheckCircle__WEBPACK_IMPORTED_MODULE_33__/* ["default"] */ .A, null),
    severity: "success",
    sx: {
      borderRadius: 3,
      fontWeight: 600
    }
  }, "Your attendance for today (", statusData.lubumbashiDate, ") is complete! Checked in at", ' ', /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, dayjs__WEBPACK_IMPORTED_MODULE_4___default()(todayRec.timeIn).format('HH:mm')), " and checked out at", ' ', /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("strong", null, dayjs__WEBPACK_IMPORTED_MODULE_4___default()(todayRec.timeOut).format('HH:mm')), ".") : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    elevation: 0,
    sx: {
      borderRadius: 3,
      border: '1px solid #e2e8f0'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, {
    fullWidth: true,
    size: "small",
    label: "Optional Note (e.g. client site or shift note)",
    value: note,
    onChange: e => setNote(e.target.value),
    sx: {
      mb: 2
    }
  }), statusData.canCheckIn && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    size: "large",
    variant: "contained",
    disabled: submitting,
    startIcon: submitting ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
      size: 18,
      color: "inherit"
    }) : isRemoteField ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Login__WEBPACK_IMPORTED_MODULE_31__/* ["default"] */ .A, null) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_QrCodeScanner__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, null),
    onClick: () => startQrScanForAction('check-in'),
    sx: {
      py: 1.5,
      borderRadius: 2.5,
      bgcolor: '#15803d',
      '&:hover': {
        bgcolor: '#166534'
      },
      textTransform: 'none',
      fontWeight: 800,
      fontSize: '1rem'
    }
  }, submitting ? 'Recording Check-In...' : isRemoteField ? 'Remote GPS Check-In' : 'Scan Branch QR & Check-In'), statusData.canCheckOut && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    size: "large",
    variant: "contained",
    disabled: submitting,
    startIcon: submitting ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
      size: 18,
      color: "inherit"
    }) : isRemoteField ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Logout__WEBPACK_IMPORTED_MODULE_32__/* ["default"] */ .A, null) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_QrCodeScanner__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, null),
    onClick: () => startQrScanForAction('check-out'),
    sx: {
      py: 1.5,
      borderRadius: 2.5,
      bgcolor: '#30368a',
      '&:hover': {
        bgcolor: '#202a5a'
      },
      textTransform: 'none',
      fontWeight: 800,
      fontSize: '1rem'
    }
  }, submitting ? 'Recording Check-Out...' : isRemoteField ? 'Remote GPS Check-Out' : 'Scan Branch QR & Check-Out'))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, {
    disableEnforceFocus: true,
    disableRestoreFocus: true,
    open: scannerOpen,
    onClose: () => {
      stopScanner();
      setScannerOpen(false);
    },
    maxWidth: "xs",
    fullWidth: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#30368a',
      color: 'white',
      fontWeight: 700
    }
  }, pendingAction === 'check-out' ? 'Scan Branch QR — Check-Out' : 'Scan Branch QR — Check-In'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      pt: 2
    }
  }, scannerError ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    severity: "error",
    sx: {
      mb: 1.5
    }
  }, scannerError) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "body2",
    color: "text.secondary",
    sx: {
      mb: 1.5
    }
  }, "Point your camera at the Global Gate Attendance QR code posted at your branch."), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    id: "gg-attendance-qr-reader",
    sx: {
      width: '100%',
      minHeight: 260,
      borderRadius: 2,
      overflow: 'hidden',
      bgcolor: '#0f172a'
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    onClick: () => {
      stopScanner();
      setScannerOpen(false);
    },
    sx: {
      textTransform: 'none'
    }
  }, "Cancel"))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (SelfServiceAttendance);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 33829
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  A: () => (/* binding */ esm_browser_v4)
});

;// ./node_modules/uuid/dist/esm-browser/native.js
const randomUUID = typeof crypto !== 'undefined' && crypto.randomUUID && crypto.randomUUID.bind(crypto);
/* harmony default export */ const esm_browser_native = ({
  randomUUID
});
;// ./node_modules/uuid/dist/esm-browser/rng.js
// Unique ID creation requires a high quality random # generator. In the browser we therefore
// require the crypto API and do not support built-in fallback to lower quality random number
// generators (like Math.random()).
let getRandomValues;
const rnds8 = new Uint8Array(16);
function rng() {
  // lazy load so that environments that need to polyfill have a chance to do so
  if (!getRandomValues) {
    // getRandomValues needs to be invoked in a context where "this" is a Crypto implementation.
    getRandomValues = typeof crypto !== 'undefined' && crypto.getRandomValues && crypto.getRandomValues.bind(crypto);

    if (!getRandomValues) {
      throw new Error('crypto.getRandomValues() not supported. See https://github.com/uuidjs/uuid#getrandomvalues-not-supported');
    }
  }

  return getRandomValues(rnds8);
}
;// ./node_modules/uuid/dist/esm-browser/stringify.js
/* unused harmony import specifier */ var validate;

/**
 * Convert array of 16 byte values to UUID string format of the form:
 * XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
 */

const byteToHex = [];

for (let i = 0; i < 256; ++i) {
  byteToHex.push((i + 0x100).toString(16).slice(1));
}

function unsafeStringify(arr, offset = 0) {
  // Note: Be careful editing this code!  It's been tuned for performance
  // and works in ways you may not expect. See https://github.com/uuidjs/uuid/pull/434
  return byteToHex[arr[offset + 0]] + byteToHex[arr[offset + 1]] + byteToHex[arr[offset + 2]] + byteToHex[arr[offset + 3]] + '-' + byteToHex[arr[offset + 4]] + byteToHex[arr[offset + 5]] + '-' + byteToHex[arr[offset + 6]] + byteToHex[arr[offset + 7]] + '-' + byteToHex[arr[offset + 8]] + byteToHex[arr[offset + 9]] + '-' + byteToHex[arr[offset + 10]] + byteToHex[arr[offset + 11]] + byteToHex[arr[offset + 12]] + byteToHex[arr[offset + 13]] + byteToHex[arr[offset + 14]] + byteToHex[arr[offset + 15]];
}

function stringify(arr, offset = 0) {
  const uuid = unsafeStringify(arr, offset); // Consistency check for valid UUID.  If this throws, it's likely due to one
  // of the following:
  // - One or more input array values don't map to a hex octet (leading to
  // "undefined" in the uuid)
  // - Invalid input values for the RFC `version` or `variant` fields

  if (!validate(uuid)) {
    throw TypeError('Stringified UUID is invalid');
  }

  return uuid;
}

/* harmony default export */ const esm_browser_stringify = ((/* unused pure expression or super */ null && (stringify)));
;// ./node_modules/uuid/dist/esm-browser/v4.js




function v4(options, buf, offset) {
  if (esm_browser_native.randomUUID && !buf && !options) {
    return esm_browser_native.randomUUID();
  }

  options = options || {};
  const rnds = options.random || (options.rng || rng)(); // Per 4.4, set bits for version and `clock_seq_hi_and_reserved`

  rnds[6] = rnds[6] & 0x0f | 0x40;
  rnds[8] = rnds[8] & 0x3f | 0x80; // Copy bytes to buffer, if provided

  if (buf) {
    offset = offset || 0;

    for (let i = 0; i < 16; ++i) {
      buf[offset + i] = rnds[i];
    }

    return buf;
  }

  return unsafeStringify(rnds);
}

/* harmony default export */ const esm_browser_v4 = (v4);

/***/ }

}]);