"use strict";
(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[4199],{

/***/ 14199
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(84976);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(47767);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(86701);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(82022);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(73357);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(36632);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(87458);
/* harmony import */ var _mui_icons_material_ArrowBack__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(92659);
/* harmony import */ var _mui_icons_material_Refresh__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(42702);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(71510);
/* harmony import */ var _img_images_png__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(72761);
/* harmony import */ var _img_images_png__WEBPACK_IMPORTED_MODULE_15___default = /*#__PURE__*/__webpack_require__.n(_img_images_png__WEBPACK_IMPORTED_MODULE_15__);
/* harmony import */ var _hooks_useCompanyProfile__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(86200);
/* harmony import */ var _utils_imageSrcUtils__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(58240);
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
;









function formatLubumbashiTime(utcMs) {
  var shifted = new Date(utcMs + 2 * 60 * 60 * 1000);
  var hh = String(shifted.getUTCHours()).padStart(2, '0');
  var mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  var ss = String(shifted.getUTCSeconds()).padStart(2, '0');
  return "".concat(hh, ":").concat(mm, ":").concat(ss);
}
function AttendanceKiosk() {
  var _qrPayload$rotating;
  var navigate = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_2__/* .useNavigate */ .Zp)();
  var _useSearchParams = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_1__/* .useSearchParams */ .ok)(),
    _useSearchParams2 = _slicedToArray(_useSearchParams, 1),
    searchParams = _useSearchParams2[0];
  var branchId = (searchParams.get('branchId') || localStorage.getItem('selectedBranch') || 'HQ').toUpperCase();
  var _useCompanyProfile = (0,_hooks_useCompanyProfile__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .Ay)(),
    profile = _useCompanyProfile.profile;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState2 = _slicedToArray(_useState, 2),
    loading = _useState2[0],
    setLoading = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState4 = _slicedToArray(_useState3, 2),
    error = _useState4[0],
    setError = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState6 = _slicedToArray(_useState5, 2),
    qrPayload = _useState6[0],
    setQrPayload = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(60),
    _useState8 = _slicedToArray(_useState7, 2),
    secondsLeft = _useState8[0],
    setSecondsLeft = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState0 = _slicedToArray(_useState9, 2),
    serverOffsetMs = _useState0[0],
    setServerOffsetMs = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('--:--:--'),
    _useState10 = _slicedToArray(_useState1, 2),
    clockText = _useState10[0],
    setClockText = _useState10[1];
  var fetchRotatingQr = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(/*#__PURE__*/_asyncToGenerator(function* () {
    try {
      var _res$data, _d$rotating;
      var res = yield axios__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_14__/* .ENDPOINT_URL */ .m, "/companyProfile/branch-qr/").concat(encodeURIComponent(branchId)));
      var d = (res === null || res === void 0 || (_res$data = res.data) === null || _res$data === void 0 ? void 0 : _res$data.data) || null;
      setQrPayload(d);
      setError('');
      if (d !== null && d !== void 0 && (_d$rotating = d.rotating) !== null && _d$rotating !== void 0 && _d$rotating.expiresInSeconds) {
        setSecondsLeft(d.rotating.expiresInSeconds);
      } else {
        setSecondsLeft(60);
      }
      if (d !== null && d !== void 0 && d.serverTimeIso) {
        var offset = new Date(d.serverTimeIso).getTime() - Date.now();
        setServerOffsetMs(offset);
        setClockText(formatLubumbashiTime(Date.now() + offset));
      }
    } catch (err) {
      var _err$response;
      setError((err === null || err === void 0 || (_err$response = err.response) === null || _err$response === void 0 || (_err$response = _err$response.data) === null || _err$response === void 0 ? void 0 : _err$response.message) || 'Unable to load Kiosk QR code. Admin/CEO access is required.');
    } finally {
      setLoading(false);
    }
  }), [branchId]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    fetchRotatingQr();
  }, [fetchRotatingQr]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var timer = setInterval(() => {
      setClockText(formatLubumbashiTime(Date.now() + serverOffsetMs));
      setSecondsLeft(prev => {
        if (prev <= 1) {
          fetchRotatingQr();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [fetchRotatingQr, serverOffsetMs]);
  var logoSrc = (0,_utils_imageSrcUtils__WEBPACK_IMPORTED_MODULE_17__/* .normalizeImageSrc */ .Xv)(profile === null || profile === void 0 ? void 0 : profile.logo) || (_img_images_png__WEBPACK_IMPORTED_MODULE_15___default());
  var progressPct = Math.max(0, Math.min(100, secondsLeft / 60 * 100));
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      p: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      position: 'fixed',
      top: 16,
      left: 16
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    variant: "outlined",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_ArrowBack__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, null),
    onClick: () => navigate(-1),
    sx: {
      color: '#fff',
      borderColor: 'rgba(255,255,255,0.4)',
      textTransform: 'none',
      fontWeight: 700
    }
  }, "Exit Kiosk")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .A, {
    elevation: 8,
    sx: {
      maxWidth: 520,
      width: '100%',
      p: 4,
      borderRadius: 4,
      textAlign: 'center',
      bgcolor: '#ffffff'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("img", {
    src: logoSrc,
    alt: "Global Gate Logo",
    style: {
      height: 56,
      objectFit: 'contain',
      marginBottom: 8
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    variant: "h5",
    fontWeight: 800,
    color: "#30368a"
  }, (profile === null || profile === void 0 ? void 0 : profile.companyName) || 'GLOBAL GATE SARL'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'center',
      gap: 1,
      my: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    label: "BRANCH: ".concat((qrPayload === null || qrPayload === void 0 ? void 0 : qrPayload.branchId) || branchId),
    color: "primary",
    sx: {
      fontWeight: 800
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, {
    label: "UTC+2 \u2022 ".concat(clockText),
    variant: "outlined",
    sx: {
      fontWeight: 700
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    variant: "body2",
    color: "text.secondary",
    sx: {
      mb: 2
    }
  }, "Live Rotating Attendance Kiosk \u2014 Scan with Global Gate App \u2192 My Attendance"), loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      py: 6
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, null)) : error ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    severity: "error",
    sx: {
      textAlign: 'left',
      mb: 2
    }
  }, error) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      display: 'inline-block',
      p: 1.5,
      border: '2px solid #30368a',
      borderRadius: 3,
      bgcolor: '#fff',
      mb: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("img", {
    src: qrPayload === null || qrPayload === void 0 || (_qrPayload$rotating = qrPayload.rotating) === null || _qrPayload$rotating === void 0 ? void 0 : _qrPayload$rotating.qrDataUrl,
    alt: "Rotating Kiosk QR",
    style: {
      width: 300,
      height: 300,
      display: 'block'
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A, {
    sx: {
      maxWidth: 320,
      mx: 'auto',
      mb: 1.5
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .A, {
    variant: "determinate",
    value: progressPct,
    sx: {
      height: 8,
      borderRadius: 4,
      bgcolor: '#e2e8f0'
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    variant: "caption",
    color: "text.secondary",
    fontWeight: 700,
    sx: {
      mt: 0.75,
      display: 'block'
    }
  }, "Auto-refreshing QR in ", secondsLeft, "s")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    size: "small",
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Refresh__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .A, null),
    onClick: fetchRotatingQr,
    sx: {
      textTransform: 'none',
      fontWeight: 700
    }
  }, "Refresh Now"))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (AttendanceKiosk);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ }

}]);