(this["webpackChunkgg_management"] = this["webpackChunkgg_management"] || []).push([[5910],{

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

/***/ 54790
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  A: () => (/* binding */ ToggleButton_ToggleButton)
});

// EXTERNAL MODULE: ./node_modules/@babel/runtime/helpers/esm/objectWithoutPropertiesLoose.js
var objectWithoutPropertiesLoose = __webpack_require__(98587);
// EXTERNAL MODULE: ./node_modules/@babel/runtime/helpers/esm/extends.js
var esm_extends = __webpack_require__(58168);
// EXTERNAL MODULE: ./node_modules/react/index.js
var react = __webpack_require__(96540);
// EXTERNAL MODULE: ./node_modules/clsx/dist/clsx.mjs
var clsx = __webpack_require__(34164);
// EXTERNAL MODULE: ./node_modules/@mui/utils/esm/resolveProps/resolveProps.js
var resolveProps = __webpack_require__(47379);
// EXTERNAL MODULE: ./node_modules/@mui/utils/esm/composeClasses/composeClasses.js
var composeClasses = __webpack_require__(75659);
// EXTERNAL MODULE: ./node_modules/@mui/system/esm/colorManipulator.js
var colorManipulator = __webpack_require__(24279);
// EXTERNAL MODULE: ./node_modules/@mui/material/ButtonBase/ButtonBase.js + 4 modules
var ButtonBase = __webpack_require__(18850);
// EXTERNAL MODULE: ./node_modules/@mui/material/utils/capitalize.js
var capitalize = __webpack_require__(28466);
// EXTERNAL MODULE: ./node_modules/@mui/material/DefaultPropsProvider/DefaultPropsProvider.js
var DefaultPropsProvider = __webpack_require__(25669);
// EXTERNAL MODULE: ./node_modules/@mui/material/styles/styled.js
var styled = __webpack_require__(11848);
// EXTERNAL MODULE: ./node_modules/@mui/material/ToggleButton/toggleButtonClasses.js
var toggleButtonClasses = __webpack_require__(75949);
// EXTERNAL MODULE: ./node_modules/@mui/material/ToggleButtonGroup/ToggleButtonGroupContext.js
var ToggleButtonGroupContext = __webpack_require__(46232);
// EXTERNAL MODULE: ./node_modules/@mui/material/ToggleButtonGroup/ToggleButtonGroupButtonContext.js
var ToggleButtonGroupButtonContext = __webpack_require__(40156);
;// ./node_modules/@mui/material/ToggleButtonGroup/isValueSelected.js
// Determine if the toggle button value matches, or is contained in, the
// candidate group value.
function isValueSelected(value, candidate) {
  if (candidate === undefined || value === undefined) {
    return false;
  }
  if (Array.isArray(candidate)) {
    return candidate.indexOf(value) >= 0;
  }
  return value === candidate;
}
// EXTERNAL MODULE: ./node_modules/react/jsx-runtime.js
var jsx_runtime = __webpack_require__(74848);
;// ./node_modules/@mui/material/ToggleButton/ToggleButton.js
'use client';

// @inheritedComponent ButtonBase


const _excluded = ["value"],
  _excluded2 = ["children", "className", "color", "disabled", "disableFocusRipple", "fullWidth", "onChange", "onClick", "selected", "size", "value"];















const useUtilityClasses = ownerState => {
  const {
    classes,
    fullWidth,
    selected,
    disabled,
    size,
    color
  } = ownerState;
  const slots = {
    root: ['root', selected && 'selected', disabled && 'disabled', fullWidth && 'fullWidth', `size${(0,capitalize/* default */.A)(size)}`, color]
  };
  return (0,composeClasses/* default */.A)(slots, toggleButtonClasses/* getToggleButtonUtilityClass */.J, classes);
};
const ToggleButtonRoot = (0,styled/* default */.Ay)(ButtonBase/* default */.A, {
  name: 'MuiToggleButton',
  slot: 'Root',
  overridesResolver: (props, styles) => {
    const {
      ownerState
    } = props;
    return [styles.root, styles[`size${(0,capitalize/* default */.A)(ownerState.size)}`]];
  }
})(({
  theme,
  ownerState
}) => {
  let selectedColor = ownerState.color === 'standard' ? theme.palette.text.primary : theme.palette[ownerState.color].main;
  let selectedColorChannel;
  if (theme.vars) {
    selectedColor = ownerState.color === 'standard' ? theme.vars.palette.text.primary : theme.vars.palette[ownerState.color].main;
    selectedColorChannel = ownerState.color === 'standard' ? theme.vars.palette.text.primaryChannel : theme.vars.palette[ownerState.color].mainChannel;
  }
  return (0,esm_extends/* default */.A)({}, theme.typography.button, {
    borderRadius: (theme.vars || theme).shape.borderRadius,
    padding: 11,
    border: `1px solid ${(theme.vars || theme).palette.divider}`,
    color: (theme.vars || theme).palette.action.active
  }, ownerState.fullWidth && {
    width: '100%'
  }, {
    [`&.${toggleButtonClasses/* default */.A.disabled}`]: {
      color: (theme.vars || theme).palette.action.disabled,
      border: `1px solid ${(theme.vars || theme).palette.action.disabledBackground}`
    },
    '&:hover': {
      textDecoration: 'none',
      // Reset on mouse devices
      backgroundColor: theme.vars ? `rgba(${theme.vars.palette.text.primaryChannel} / ${theme.vars.palette.action.hoverOpacity})` : (0,colorManipulator/* alpha */.X4)(theme.palette.text.primary, theme.palette.action.hoverOpacity),
      '@media (hover: none)': {
        backgroundColor: 'transparent'
      }
    },
    [`&.${toggleButtonClasses/* default */.A.selected}`]: {
      color: selectedColor,
      backgroundColor: theme.vars ? `rgba(${selectedColorChannel} / ${theme.vars.palette.action.selectedOpacity})` : (0,colorManipulator/* alpha */.X4)(selectedColor, theme.palette.action.selectedOpacity),
      '&:hover': {
        backgroundColor: theme.vars ? `rgba(${selectedColorChannel} / calc(${theme.vars.palette.action.selectedOpacity} + ${theme.vars.palette.action.hoverOpacity}))` : (0,colorManipulator/* alpha */.X4)(selectedColor, theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity),
        // Reset on touch devices, it doesn't add specificity
        '@media (hover: none)': {
          backgroundColor: theme.vars ? `rgba(${selectedColorChannel} / ${theme.vars.palette.action.selectedOpacity})` : (0,colorManipulator/* alpha */.X4)(selectedColor, theme.palette.action.selectedOpacity)
        }
      }
    }
  }, ownerState.size === 'small' && {
    padding: 7,
    fontSize: theme.typography.pxToRem(13)
  }, ownerState.size === 'large' && {
    padding: 15,
    fontSize: theme.typography.pxToRem(15)
  });
});
const ToggleButton = /*#__PURE__*/react.forwardRef(function ToggleButton(inProps, ref) {
  // props priority: `inProps` > `contextProps` > `themeDefaultProps`
  const _React$useContext = react.useContext(ToggleButtonGroupContext/* default */.A),
    {
      value: contextValue
    } = _React$useContext,
    contextProps = (0,objectWithoutPropertiesLoose/* default */.A)(_React$useContext, _excluded);
  const toggleButtonGroupButtonContextPositionClassName = react.useContext(ToggleButtonGroupButtonContext/* default */.A);
  const resolvedProps = (0,resolveProps/* default */.A)((0,esm_extends/* default */.A)({}, contextProps, {
    selected: isValueSelected(inProps.value, contextValue)
  }), inProps);
  const props = (0,DefaultPropsProvider/* useDefaultProps */.b)({
    props: resolvedProps,
    name: 'MuiToggleButton'
  });
  const {
      children,
      className,
      color = 'standard',
      disabled = false,
      disableFocusRipple = false,
      fullWidth = false,
      onChange,
      onClick,
      selected,
      size = 'medium',
      value
    } = props,
    other = (0,objectWithoutPropertiesLoose/* default */.A)(props, _excluded2);
  const ownerState = (0,esm_extends/* default */.A)({}, props, {
    color,
    disabled,
    disableFocusRipple,
    fullWidth,
    size
  });
  const classes = useUtilityClasses(ownerState);
  const handleChange = event => {
    if (onClick) {
      onClick(event, value);
      if (event.defaultPrevented) {
        return;
      }
    }
    if (onChange) {
      onChange(event, value);
    }
  };
  const positionClassName = toggleButtonGroupButtonContextPositionClassName || '';
  return /*#__PURE__*/(0,jsx_runtime.jsx)(ToggleButtonRoot, (0,esm_extends/* default */.A)({
    className: (0,clsx/* default */.A)(contextProps.className, classes.root, className, positionClassName),
    disabled: disabled,
    focusRipple: !disableFocusRipple,
    ref: ref,
    onClick: handleChange,
    onChange: onChange,
    value: value,
    ownerState: ownerState,
    "aria-pressed": selected
  }, other, {
    children: children
  }));
});
 false ? 0 : void 0;
/* harmony default export */ const ToggleButton_ToggleButton = (ToggleButton);

/***/ },

/***/ 75949
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   J: () => (/* binding */ getToggleButtonUtilityClass)
/* harmony export */ });
/* harmony import */ var _mui_utils_generateUtilityClasses__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(38413);
/* harmony import */ var _mui_utils_generateUtilityClass__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(31609);


function getToggleButtonUtilityClass(slot) {
  return (0,_mui_utils_generateUtilityClass__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .Ay)('MuiToggleButton', slot);
}
const toggleButtonClasses = (0,_mui_utils_generateUtilityClasses__WEBPACK_IMPORTED_MODULE_0__/* ["default"] */ .A)('MuiToggleButton', ['root', 'disabled', 'selected', 'standard', 'primary', 'secondary', 'sizeSmall', 'sizeMedium', 'sizeLarge', 'fullWidth']);
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (toggleButtonClasses);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "A", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 37483
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  A: () => (/* binding */ ToggleButtonGroup_ToggleButtonGroup)
});

// EXTERNAL MODULE: ./node_modules/@babel/runtime/helpers/esm/objectWithoutPropertiesLoose.js
var objectWithoutPropertiesLoose = __webpack_require__(98587);
// EXTERNAL MODULE: ./node_modules/@babel/runtime/helpers/esm/extends.js
var esm_extends = __webpack_require__(58168);
// EXTERNAL MODULE: ./node_modules/react/index.js
var react = __webpack_require__(96540);
// EXTERNAL MODULE: ./node_modules/clsx/dist/clsx.mjs
var clsx = __webpack_require__(34164);
// EXTERNAL MODULE: ./node_modules/@mui/utils/esm/composeClasses/composeClasses.js
var composeClasses = __webpack_require__(75659);
;// ./node_modules/@mui/utils/esm/getValidReactChildren/getValidReactChildren.js


/**
 * Gets only the valid children of a component,
 * and ignores any nullish or falsy child.
 *
 * @param children the children
 */
function getValidReactChildren(children) {
  return react.Children.toArray(children).filter(child => /*#__PURE__*/react.isValidElement(child));
}
// EXTERNAL MODULE: ./node_modules/@mui/material/styles/styled.js
var styled = __webpack_require__(11848);
// EXTERNAL MODULE: ./node_modules/@mui/material/DefaultPropsProvider/DefaultPropsProvider.js
var DefaultPropsProvider = __webpack_require__(25669);
// EXTERNAL MODULE: ./node_modules/@mui/material/utils/capitalize.js
var capitalize = __webpack_require__(28466);
// EXTERNAL MODULE: ./node_modules/@mui/utils/esm/generateUtilityClasses/generateUtilityClasses.js
var generateUtilityClasses = __webpack_require__(38413);
// EXTERNAL MODULE: ./node_modules/@mui/utils/esm/generateUtilityClass/generateUtilityClass.js
var generateUtilityClass = __webpack_require__(31609);
;// ./node_modules/@mui/material/ToggleButtonGroup/toggleButtonGroupClasses.js


function getToggleButtonGroupUtilityClass(slot) {
  return (0,generateUtilityClass/* default */.Ay)('MuiToggleButtonGroup', slot);
}
const toggleButtonGroupClasses = (0,generateUtilityClasses/* default */.A)('MuiToggleButtonGroup', ['root', 'selected', 'horizontal', 'vertical', 'disabled', 'grouped', 'groupedHorizontal', 'groupedVertical', 'fullWidth', 'firstButton', 'lastButton', 'middleButton']);
/* harmony default export */ const ToggleButtonGroup_toggleButtonGroupClasses = (toggleButtonGroupClasses);
// EXTERNAL MODULE: ./node_modules/@mui/material/ToggleButtonGroup/ToggleButtonGroupContext.js
var ToggleButtonGroupContext = __webpack_require__(46232);
// EXTERNAL MODULE: ./node_modules/@mui/material/ToggleButtonGroup/ToggleButtonGroupButtonContext.js
var ToggleButtonGroupButtonContext = __webpack_require__(40156);
// EXTERNAL MODULE: ./node_modules/@mui/material/ToggleButton/toggleButtonClasses.js
var toggleButtonClasses = __webpack_require__(75949);
// EXTERNAL MODULE: ./node_modules/react/jsx-runtime.js
var jsx_runtime = __webpack_require__(74848);
;// ./node_modules/@mui/material/ToggleButtonGroup/ToggleButtonGroup.js
'use client';



const _excluded = ["children", "className", "color", "disabled", "exclusive", "fullWidth", "onChange", "orientation", "size", "value"];














const useUtilityClasses = ownerState => {
  const {
    classes,
    orientation,
    fullWidth,
    disabled
  } = ownerState;
  const slots = {
    root: ['root', orientation === 'vertical' && 'vertical', fullWidth && 'fullWidth'],
    grouped: ['grouped', `grouped${(0,capitalize/* default */.A)(orientation)}`, disabled && 'disabled'],
    firstButton: ['firstButton'],
    lastButton: ['lastButton'],
    middleButton: ['middleButton']
  };
  return (0,composeClasses/* default */.A)(slots, getToggleButtonGroupUtilityClass, classes);
};
const ToggleButtonGroupRoot = (0,styled/* default */.Ay)('div', {
  name: 'MuiToggleButtonGroup',
  slot: 'Root',
  overridesResolver: (props, styles) => {
    const {
      ownerState
    } = props;
    return [{
      [`& .${ToggleButtonGroup_toggleButtonGroupClasses.grouped}`]: styles.grouped
    }, {
      [`& .${ToggleButtonGroup_toggleButtonGroupClasses.grouped}`]: styles[`grouped${(0,capitalize/* default */.A)(ownerState.orientation)}`]
    }, {
      [`& .${ToggleButtonGroup_toggleButtonGroupClasses.firstButton}`]: styles.firstButton
    }, {
      [`& .${ToggleButtonGroup_toggleButtonGroupClasses.lastButton}`]: styles.lastButton
    }, {
      [`& .${ToggleButtonGroup_toggleButtonGroupClasses.middleButton}`]: styles.middleButton
    }, styles.root, ownerState.orientation === 'vertical' && styles.vertical, ownerState.fullWidth && styles.fullWidth];
  }
})(({
  ownerState,
  theme
}) => (0,esm_extends/* default */.A)({
  display: 'inline-flex',
  borderRadius: (theme.vars || theme).shape.borderRadius
}, ownerState.orientation === 'vertical' && {
  flexDirection: 'column'
}, ownerState.fullWidth && {
  width: '100%'
}, {
  [`& .${ToggleButtonGroup_toggleButtonGroupClasses.grouped}`]: (0,esm_extends/* default */.A)({}, ownerState.orientation === 'horizontal' ? {
    [`&.${ToggleButtonGroup_toggleButtonGroupClasses.selected} + .${ToggleButtonGroup_toggleButtonGroupClasses.grouped}.${ToggleButtonGroup_toggleButtonGroupClasses.selected}`]: {
      borderLeft: 0,
      marginLeft: 0
    }
  } : {
    [`&.${ToggleButtonGroup_toggleButtonGroupClasses.selected} + .${ToggleButtonGroup_toggleButtonGroupClasses.grouped}.${ToggleButtonGroup_toggleButtonGroupClasses.selected}`]: {
      borderTop: 0,
      marginTop: 0
    }
  })
}, ownerState.orientation === 'horizontal' ? {
  [`& .${ToggleButtonGroup_toggleButtonGroupClasses.firstButton},& .${ToggleButtonGroup_toggleButtonGroupClasses.middleButton}`]: {
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0
  },
  [`& .${ToggleButtonGroup_toggleButtonGroupClasses.lastButton},& .${ToggleButtonGroup_toggleButtonGroupClasses.middleButton}`]: {
    marginLeft: -1,
    borderLeft: '1px solid transparent',
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0
  }
} : {
  [`& .${ToggleButtonGroup_toggleButtonGroupClasses.firstButton},& .${ToggleButtonGroup_toggleButtonGroupClasses.middleButton}`]: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0
  },
  [`& .${ToggleButtonGroup_toggleButtonGroupClasses.lastButton},& .${ToggleButtonGroup_toggleButtonGroupClasses.middleButton}`]: {
    marginTop: -1,
    borderTop: '1px solid transparent',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0
  }
}, ownerState.orientation === 'horizontal' ? {
  [`& .${ToggleButtonGroup_toggleButtonGroupClasses.lastButton}.${toggleButtonClasses/* default */.A.disabled},& .${ToggleButtonGroup_toggleButtonGroupClasses.middleButton}.${toggleButtonClasses/* default */.A.disabled}`]: {
    borderLeft: '1px solid transparent'
  }
} : {
  [`& .${ToggleButtonGroup_toggleButtonGroupClasses.lastButton}.${toggleButtonClasses/* default */.A.disabled},& .${ToggleButtonGroup_toggleButtonGroupClasses.middleButton}.${toggleButtonClasses/* default */.A.disabled}`]: {
    borderTop: '1px solid transparent'
  }
}));
const ToggleButtonGroup = /*#__PURE__*/react.forwardRef(function ToggleButtonGroup(inProps, ref) {
  const props = (0,DefaultPropsProvider/* useDefaultProps */.b)({
    props: inProps,
    name: 'MuiToggleButtonGroup'
  });
  const {
      children,
      className,
      color = 'standard',
      disabled = false,
      exclusive = false,
      fullWidth = false,
      onChange,
      orientation = 'horizontal',
      size = 'medium',
      value
    } = props,
    other = (0,objectWithoutPropertiesLoose/* default */.A)(props, _excluded);
  const ownerState = (0,esm_extends/* default */.A)({}, props, {
    disabled,
    fullWidth,
    orientation,
    size
  });
  const classes = useUtilityClasses(ownerState);
  const handleChange = react.useCallback((event, buttonValue) => {
    if (!onChange) {
      return;
    }
    const index = value && value.indexOf(buttonValue);
    let newValue;
    if (value && index >= 0) {
      newValue = value.slice();
      newValue.splice(index, 1);
    } else {
      newValue = value ? value.concat(buttonValue) : [buttonValue];
    }
    onChange(event, newValue);
  }, [onChange, value]);
  const handleExclusiveChange = react.useCallback((event, buttonValue) => {
    if (!onChange) {
      return;
    }
    onChange(event, value === buttonValue ? null : buttonValue);
  }, [onChange, value]);
  const context = react.useMemo(() => ({
    className: classes.grouped,
    onChange: exclusive ? handleExclusiveChange : handleChange,
    value,
    size,
    fullWidth,
    color,
    disabled
  }), [classes.grouped, exclusive, handleExclusiveChange, handleChange, value, size, fullWidth, color, disabled]);
  const validChildren = getValidReactChildren(children);
  const childrenCount = validChildren.length;
  const getButtonPositionClassName = index => {
    const isFirstButton = index === 0;
    const isLastButton = index === childrenCount - 1;
    if (isFirstButton && isLastButton) {
      return '';
    }
    if (isFirstButton) {
      return classes.firstButton;
    }
    if (isLastButton) {
      return classes.lastButton;
    }
    return classes.middleButton;
  };
  return /*#__PURE__*/(0,jsx_runtime.jsx)(ToggleButtonGroupRoot, (0,esm_extends/* default */.A)({
    role: "group",
    className: (0,clsx/* default */.A)(classes.root, className),
    ref: ref,
    ownerState: ownerState
  }, other, {
    children: /*#__PURE__*/(0,jsx_runtime.jsx)(ToggleButtonGroupContext/* default */.A.Provider, {
      value: context,
      children: validChildren.map((child, index) => {
        if (false) // removed by dead control flow
{}
        return /*#__PURE__*/(0,jsx_runtime.jsx)(ToggleButtonGroupButtonContext/* default */.A.Provider, {
          value: getButtonPositionClassName(index),
          children: child
        }, index);
      })
    })
  }));
});
 false ? 0 : void 0;
/* harmony default export */ const ToggleButtonGroup_ToggleButtonGroup = (ToggleButtonGroup);

/***/ },

/***/ 40156
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);

/**
 * @ignore - internal component.
 */
const ToggleButtonGroupButtonContext = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createContext(undefined);
if (false) // removed by dead control flow
{}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ToggleButtonGroupButtonContext);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "A", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 46232
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);

/**
 * @ignore - internal component.
 */
const ToggleButtonGroupContext = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createContext({});
if (false) // removed by dead control flow
{}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ToggleButtonGroupContext);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "A", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 25910
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(96540);
/* harmony import */ var _component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(13045);
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(13561);
/* harmony import */ var _features_auth_authSlice__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(32005);
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(47767);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(69067);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(14519);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(89828);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(8532);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(11641);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(14073);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(88248);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(49799);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(8239);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(60538);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(844);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(86531);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(37483);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(54790);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(71543);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(82022);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(86990);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(36632);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(33198);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(64137);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(96627);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(86798);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(70691);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(43884);
/* harmony import */ var _mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(62274);
/* harmony import */ var _NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(95236);
/* harmony import */ var _MessageAdminView__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(83818);
/* harmony import */ var _component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(40301);
/* harmony import */ var _mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(98984);
/* harmony import */ var _mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(67034);
/* harmony import */ var _mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(28597);
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(11848);
/* harmony import */ var react_toastify__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(99571);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(74353);
/* harmony import */ var dayjs__WEBPACK_IMPORTED_MODULE_38___default = /*#__PURE__*/__webpack_require__.n(dayjs__WEBPACK_IMPORTED_MODULE_38__);
/* harmony import */ var dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(90445);
/* harmony import */ var dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_39___default = /*#__PURE__*/__webpack_require__.n(dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_39__);
/* harmony import */ var axios__WEBPACK_IMPORTED_MODULE_40__ = __webpack_require__(86701);
/* harmony import */ var _utils_apiCache__WEBPACK_IMPORTED_MODULE_41__ = __webpack_require__(46986);
/* harmony import */ var _utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_42__ = __webpack_require__(83017);
/* harmony import */ var _utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_42___default = /*#__PURE__*/__webpack_require__.n(_utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_42__);
/* harmony import */ var _mui_x_date_pickers_LocalizationProvider__WEBPACK_IMPORTED_MODULE_43__ = __webpack_require__(75737);
/* harmony import */ var _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_44__ = __webpack_require__(601);
/* harmony import */ var _mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_45__ = __webpack_require__(48484);
/* harmony import */ var _apiConfig__WEBPACK_IMPORTED_MODULE_46__ = __webpack_require__(71510);
/* harmony import */ var _utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__ = __webpack_require__(91396);
/* harmony import */ var _utils_nonBlockingDialog__WEBPACK_IMPORTED_MODULE_48__ = __webpack_require__(46542);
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




























dayjs__WEBPACK_IMPORTED_MODULE_38___default().extend((dayjs_plugin_customParseFormat__WEBPACK_IMPORTED_MODULE_39___default()));

// Global helper to parse dates robustly across formats
var parseDate = d => {
  if (!d) return dayjs__WEBPACK_IMPORTED_MODULE_38___default()(null);
  if (typeof d === 'string') {
    var formats = ['YYYY-MM-DD', 'DD/MM/YYYY', 'D/M/YYYY', 'DD-MM-YYYY', 'DD/MM/YY', 'D/M/YY', 'YYYY-MM-DDTHH:mm:ss.SSSZ'];
    var parsed = dayjs__WEBPACK_IMPORTED_MODULE_38___default()(d, formats, true);
    if (!parsed.isValid()) parsed = dayjs__WEBPACK_IMPORTED_MODULE_38___default()(d); // Fallback to native
    return parsed;
  }
  return dayjs__WEBPACK_IMPORTED_MODULE_38___default()(d);
};
var drawerWidth = 240;
var MainContent = (0,_mui_material_styles__WEBPACK_IMPORTED_MODULE_36__/* ["default"] */ .Ay)('main', {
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
function BlockProductionView() {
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
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState4 = _slicedToArray(_useState3, 2),
    employees = _useState4[0],
    setEmployees = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState6 = _slicedToArray(_useState5, 2),
    grantAccess = _useState6[0],
    setGrantAccess = _useState6[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    var fetchAccess = /*#__PURE__*/function () {
      var _ref2 = _asyncToGenerator(function* () {
        try {
          var _res$data;
          var res = yield (0,_utils_apiCache__WEBPACK_IMPORTED_MODULE_41__/* .cachedGet */ .Fe)("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/grantAccess"));
          var userAccess = (_res$data = res.data) === null || _res$data === void 0 || (_res$data = _res$data.data) === null || _res$data === void 0 ? void 0 : _res$data.find(row => row.userID === user.data.id);
          if (userAccess) {
            var _userAccess$modules$f;
            setGrantAccess(userAccess.modules);
            var blockAccess = (_userAccess$modules$f = userAccess.modules.find(m => m.moduleName === 'Block-Factory')) === null || _userAccess$modules$f === void 0 ? void 0 : _userAccess$modules$f.access;
            var isGG = user.data.userName === 'GG';
            if (!isGG && !(blockAccess !== null && blockAccess !== void 0 && blockAccess.createM)) {
              react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.error("You don't have permission to access Production.");
              navigate('/AdminHome');
            }
          } else if (user.data.userName !== 'GG') {
            navigate('/AdminHome');
          }
        } catch (error) {
          console.error('Error fetching access:', error);
        }
      });
      return function fetchAccess() {
        return _ref2.apply(this, arguments);
      };
    }();
    if (user.data.id) fetchAccess();
  }, [user, navigate]);
  var fetchPosRate = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(function* () {
      try {
        var _res$data2;
        var res = yield axios__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/rateReturn"));
        var val = parseFloat((_res$data2 = res.data) === null || _res$data2 === void 0 || (_res$data2 = _res$data2.data) === null || _res$data2 === void 0 || (_res$data2 = _res$data2[0]) === null || _res$data2 === void 0 ? void 0 : _res$data2.rateR);
        return Number.isFinite(val) && val > 100 ? val : _utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .DEFAULT_POS_RATE */ .mr;
      } catch (err) {
        console.error('Error fetching rate:', err);
        return _utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .DEFAULT_POS_RATE */ .mr;
      }
    });
    return function fetchPosRate() {
      return _ref3.apply(this, arguments);
    };
  }();
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      date: dayjs__WEBPACK_IMPORTED_MODULE_38___default()().format('YYYY-MM-DD'),
      machineNo: "",
      operatorName: "",
      helper1: "",
      helper2: "",
      helper3: "",
      halfDayOperator: false,
      halfDayHelper1: false,
      halfDayHelper2: false,
      halfDayHelper3: false,
      blockType: "",
      sacksUsed: 0,
      sackDetails: [],
      // Array of block counts per sack
      cementUsed: 0,
      concasseWheelbarrows: 0,
      gravelWheelbarrows: 0,
      sandWheelbarrows: 0,
      laborPot: 0
    }),
    _useState8 = _slicedToArray(_useState7, 2),
    productionData = _useState8[0],
    setProductionData = _useState8[1];
  // Unified Date range for production logs - Default to Today
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(dayjs__WEBPACK_IMPORTED_MODULE_38___default()().format('YYYY-MM-DD')),
    _useState0 = _slicedToArray(_useState9, 2),
    fromDate = _useState0[0],
    setFromDate = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(dayjs__WEBPACK_IMPORTED_MODULE_38___default()().format('YYYY-MM-DD')),
    _useState10 = _slicedToArray(_useState1, 2),
    toDate = _useState10[0],
    setToDate = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(2800),
    _useState12 = _slicedToArray(_useState11, 2),
    posRate = _useState12[0],
    setPosRate = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState14 = _slicedToArray(_useState13, 2),
    isSubmitting = _useState14[0],
    setIsSubmitting = _useState14[1];
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState16 = _slicedToArray(_useState15, 2),
    configs = _useState16[0],
    setConfigs = _useState16[1];
  var _useState17 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState18 = _slicedToArray(_useState17, 2),
    factoryProducts = _useState18[0],
    setFactoryProducts = _useState18[1];
  var productTypeOptions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => factoryProducts.length > 0 ? factoryProducts.filter(p => p.isActive !== false || p.name === productionData.blockType).map(p => p.name) : ["Block 50", "Block 33", "Block 20", "Block 15", "Block 10", "Block 14", "Block 12"], [factoryProducts, productionData.blockType]);
  var _useState19 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState20 = _slicedToArray(_useState19, 2),
    rawRecentProductions = _useState20[0],
    setRawRecentProductions = _useState20[1];
  var _useState21 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState22 = _slicedToArray(_useState21, 2),
    allMixerRecords = _useState22[0],
    setAllMixerRecords = _useState22[1];
  var _useState23 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState24 = _slicedToArray(_useState23, 2),
    dailyProductions = _useState24[0],
    setDailyProductions = _useState24[1];
  var _useState25 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState26 = _slicedToArray(_useState25, 2),
    dailyMixerWorkers = _useState26[0],
    setDailyMixerWorkers = _useState26[1];
  var toggleDrawer = () => setSideBar(!sideBar);

  // Generic refetcher for system sync
  var fetchMisc = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(function* () {
      var rate = yield fetchPosRate();
      setPosRate(rate);
      try {
        var _configRes$data, _prodRes$data, _mixerRes$data, _productsRes$data, _empRes$data;
        var _yield$Promise$all = yield Promise.all([axios__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/block-config")), axios__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/block-production")), axios__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/employee")), axios__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/block-mixer")).catch(() => ({
            data: {
              data: []
            }
          })), axios__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A.get("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/factory-products")).catch(() => ({
            data: {
              data: []
            }
          }))]),
          _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 5),
          configRes = _yield$Promise$all2[0],
          prodRes = _yield$Promise$all2[1],
          empRes = _yield$Promise$all2[2],
          mixerRes = _yield$Promise$all2[3],
          productsRes = _yield$Promise$all2[4];
        if (Array.isArray((_configRes$data = configRes.data) === null || _configRes$data === void 0 ? void 0 : _configRes$data.data)) {
          setConfigs((0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .pickActiveBlockConfig */ .tY)(configRes.data.data));
        }
        if (Array.isArray((_prodRes$data = prodRes.data) === null || _prodRes$data === void 0 ? void 0 : _prodRes$data.data)) setRawRecentProductions(prodRes.data.data);
        if (Array.isArray((_mixerRes$data = mixerRes.data) === null || _mixerRes$data === void 0 ? void 0 : _mixerRes$data.data)) setAllMixerRecords(mixerRes.data.data);
        if (Array.isArray((_productsRes$data = productsRes.data) === null || _productsRes$data === void 0 ? void 0 : _productsRes$data.data)) setFactoryProducts(productsRes.data.data);
        var allEmployees = ((_empRes$data = empRes.data) === null || _empRes$data === void 0 ? void 0 : _empRes$data.data) || [];
        var uniqueNames = new Set();
        var factoryEmployees = allEmployees.filter(e => {
          var isFactory = e.department && e.department.toUpperCase().includes('FACTORY');
          if (isFactory && (0,_utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_42__.isActiveEmployee)(e) && !uniqueNames.has(e.employeeName)) {
            uniqueNames.add(e.employeeName);
            return true;
          }
          return false;
        });
        setEmployees(factoryEmployees.length > 0 ? factoryEmployees : (0,_utils_employeeStatusUtils__WEBPACK_IMPORTED_MODULE_42__.filterActiveEmployees)(allEmployees));
      } catch (err) {
        console.error('Error fetching misc data:', err);
      }
    });
    return function fetchMisc() {
      return _ref4.apply(this, arguments);
    };
  }();
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    fetchMisc();
  }, []);

  // Update Daily states when date or raw data changes
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    setDailyProductions(rawRecentProductions.filter(p => p.date === productionData.date));
    setDailyMixerWorkers(allMixerRecords.filter(m => m.date === productionData.date));
  }, [productionData.date, rawRecentProductions, allMixerRecords]);

  // Unified per-worker share calculator (supports dynamic FactoryProducts + legacy types)
  var calculateWorkerShare = function calculateWorkerShare(typeStr, s, e, half) {
    var totalUnits = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : 0;
    var prodDoc = (0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .findProductForRecord */ .lq)(factoryProducts, {
      blockType: typeStr
    });
    return (0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .calculateWorkerShare */ .wh)(typeStr, s, e || (prodDoc === null || prodDoc === void 0 ? void 0 : prodDoc.standardSpots) || 3, half, configs === null || configs === void 0 ? void 0 : configs.laborRates, prodDoc, totalUnits);
  };
  var recentProductions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    if (!rawRecentProductions) return [];

    // Apply Date Filter
    var filteredProductions = rawRecentProductions;
    if (fromDate && toDate) {
      var fD = parseDate(fromDate).startOf('day');
      var tD = parseDate(toDate).endOf('day');
      if (fD.isValid() && tD.isValid() && !fD.isAfter(tD)) {
        filteredProductions = rawRecentProductions.filter(r => {
          var d = parseDate(r.date);
          return (d.isSame(fD, 'day') || d.isAfter(fD)) && (d.isSame(tD, 'day') || d.isBefore(tD));
        });
      } else {
        filteredProductions = [];
      }
    } else {
      filteredProductions = [];
    }
    var pricing = configs;
    var fixedMonthly = pricing ? (parseFloat(pricing.rentPrice) || 0) + (parseFloat(pricing.taxesPrice) || 0) : 0;
    var sharedMonthly = pricing ? (parseFloat(pricing.fuelPrice) || 0) + (parseFloat(pricing.transportPrice) || 0) + (parseFloat(pricing.commissionPrice) || 0) + (parseFloat(pricing.supervisorSalary) || 0) + (parseFloat(pricing.staffWages) || 0) : 0;
    var dailyOverhead = (fixedMonthly + sharedMonthly) / 26;
    return filteredProductions.map(r => {
      // Prioritize stored totalCost snapshot for complete historical integrity
      if (r.totalCost !== undefined && r.totalCost !== null && parseFloat(r.totalCost) > 0) {
        return _objectSpread(_objectSpread({}, r), {}, {
          totalCost: parseFloat(r.totalCost).toFixed(2)
        });
      }
      var wbFactor = (pricing === null || pricing === void 0 ? void 0 : pricing.wheelbarrowPerM3) || 15;
      var cM3 = (r.concasseWheelbarrows || 0) * (r.sacksUsed || 0) / wbFactor;
      var gM3 = (r.gravelWheelbarrows || 0) * (r.sacksUsed || 0) / wbFactor;
      var sM3 = (r.sandWheelbarrows || 0) * (r.sacksUsed || 0) / wbFactor;

      // 1. Labor Calculation (Prioritize saved laborPot for historical accuracy)
      var opShare = r.operatorName ? calculateWorkerShare(r.blockType, r.sacksUsed, 3, !!r.halfDayOperator) : 0;
      var h1Share = r.helper1 ? calculateWorkerShare(r.blockType, r.sacksUsed, 3, !!r.halfDayHelper1) : 0;
      var h2Share = r.helper2 ? calculateWorkerShare(r.blockType, r.sacksUsed, 3, !!r.halfDayHelper2) : 0;
      var h3Share = r.helper3 ? calculateWorkerShare(r.blockType, r.sacksUsed, 3, !!r.halfDayHelper3) : 0;
      var mixerShare = (r.sacksUsed || 0) * ((pricing === null || pricing === void 0 ? void 0 : pricing.mixerRatePerSack) || 300);
      var crewOnlyFC = opShare + h1Share + h2Share + h3Share;
      var fullCrewAndMixerFC = crewOnlyFC + mixerShare;
      var laborFC = 0;
      if (r.laborPot) {
        // Backwards-compatible detection: Check if saved laborPot includes or excludes mixer share
        var oldSchemaDiff = Math.abs(r.laborPot - fullCrewAndMixerFC);
        var newSchemaDiff = Math.abs(r.laborPot - crewOnlyFC);
        if (newSchemaDiff < oldSchemaDiff) {
          laborFC = r.laborPot + mixerShare; // New schema: crew-only, so add mixer share for total cost
        } else {
          laborFC = r.laborPot; // Old schema: already includes mixer share
        }
      } else {
        laborFC = fullCrewAndMixerFC;
      }

      // 2. Material Cost (Prioritize saved totalMatCost)
      var matCost = 0;
      if (r.totalMatCost !== undefined && r.totalMatCost !== null && parseFloat(r.totalMatCost) > 0) {
        matCost = parseFloat(r.totalMatCost);
      } else if (pricing) {
        matCost = (r.cementUsed || r.sacksUsed || 0) * (pricing.cementPrice || 0) + cM3 * (pricing.concassePrice || 0) + gM3 * (pricing.gravelPrice || 0) + sM3 * (pricing.sandPrice || 0);
      }
      var baseCost = matCost + laborFC / posRate;

      // 3. Stable Overhead Allocation (Prioritize saved snapshot for history)
      var machinesOnDate = new Set(rawRecentProductions.filter(rec => rec.date === r.date).map(rec => rec.machineNo));
      var totalMachinesOnDate = machinesOnDate.size || 1;
      var overheadShare = r.overheadSnapshot !== undefined && r.overheadSnapshot !== null && parseFloat(r.overheadSnapshot) > 0 ? parseFloat(r.overheadSnapshot) : dailyOverhead / totalMachinesOnDate;

      // Final Total Cost (Prioritize saved totalCost if available)
      var finalTotalCost = baseCost + overheadShare;
      return _objectSpread(_objectSpread({}, r), {}, {
        totalCost: parseFloat(finalTotalCost).toFixed(2)
      });
    });
  }, [rawRecentProductions, fromDate, toDate, configs, posRate]);
  var productionSummary = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    var totalSacks = 0;
    var blocksByType = {};
    recentProductions.forEach(r => {
      var sacks = parseInt(r.sacksUsed) || 0;
      var blocks = parseInt(r.totalBlocks) || 0;
      totalSacks += sacks;
      var type = r.blockType || 'Unknown';
      if (!blocksByType[type]) blocksByType[type] = 0;
      blocksByType[type] += blocks;
    });
    return {
      totalSacks,
      blocksByType
    };
  }, [recentProductions]);

  // Helper: compute actual total payout across all workers (respecting half-day)
  // EXCLUDES the virtual Mixer share from the live preview and saved laborPot as requested by the user
  var computeActualPot = data => {
    if (!data.blockType) return 0;
    var opShare = data.operatorName ? calculateWorkerShare(data.blockType, data.sacksUsed, 3, !!data.halfDayOperator) : 0;
    var h1Share = data.helper1 ? calculateWorkerShare(data.blockType, data.sacksUsed, 3, !!data.halfDayHelper1) : 0;
    var h2Share = data.helper2 ? calculateWorkerShare(data.blockType, data.sacksUsed, 3, !!data.halfDayHelper2) : 0;
    var h3Share = data.helper3 ? calculateWorkerShare(data.blockType, data.sacksUsed, 3, !!data.halfDayHelper3) : 0;
    return opShare + h1Share + h2Share + h3Share;
  };
  var alreadyAssigned = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    var names = new Set();
    var editingId = productionData._id || productionData.id;
    dailyProductions.forEach(r => {
      if (editingId && String(r._id || r.id) === String(editingId)) return;
      if (r.operatorName) names.add(r.operatorName);
      if (r.helper1) names.add(r.helper1);
      if (r.helper2) names.add(r.helper2);
      if (r.helper3) names.add(r.helper3);
    });
    dailyMixerWorkers.forEach(mw => {
      if (mw.workerName) names.add(mw.workerName);
    });
    return names;
  }, [dailyProductions, dailyMixerWorkers, productionData._id, productionData.id]);
  var getAvailableEmployees = currentField => {
    var currentSelections = [productionData.operatorName, productionData.helper1, productionData.helper2, productionData.helper3].filter((val, idx) => {
      var fields = ['operatorName', 'helper1', 'helper2', 'helper3'];
      return val && fields[idx] !== currentField;
    });
    return employees.filter(e => !alreadyAssigned.has(e.employeeName) && !currentSelections.includes(e.employeeName));
  };
  var handleSackChange = val => {
    var numSacks = parseInt(val) || 0;
    var newDetails = Array.from({
      length: numSacks
    }).map((_, i) => (productionData.sackDetails || [])[i] || 0);
    var updated = _objectSpread(_objectSpread({}, productionData), {}, {
      sacksUsed: numSacks,
      sackDetails: newDetails,
      cementUsed: numSacks
    });
    updated.laborPot = computeActualPot(updated);
    setProductionData(updated);
  };
  var handleSackDetailChange = (index, val) => {
    var newDetails = [...productionData.sackDetails];
    newDetails[index] = parseInt(val) || 0;
    setProductionData(_objectSpread(_objectSpread({}, productionData), {}, {
      sackDetails: newDetails
    }));
  };
  var getWeightedUnits = data => {
    var pairs = [[data.operatorName, data.halfDayOperator], [data.helper1, data.halfDayHelper1], [data.helper2, data.halfDayHelper2], [data.helper3, data.halfDayHelper3]];
    return pairs.filter(_ref5 => {
      var _ref6 = _slicedToArray(_ref5, 1),
        name = _ref6[0];
      return name;
    }).reduce((sum, _ref7) => {
      var _ref8 = _slicedToArray(_ref7, 2),
        half = _ref8[1];
      return sum + (half ? 0.5 : 1);
    }, 0);
  };
  var handlePersonnelChange = (field, value) => {
    var updated = _objectSpread(_objectSpread({}, productionData), {}, {
      [field]: value
    });
    if (field === 'blockType') {
      var matched = (0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .findProductForRecord */ .lq)(factoryProducts, {
        blockType: value
      });
      if (matched) {
        updated.productId = matched._id || '';
        var recipe = Array.isArray(matched.recipe) ? matched.recipe : [];
        var concasse = recipe.find(r => /concasse|crushed|aggregate|0-5/i.test(r.materialName || ''));
        var gravel = recipe.find(r => /gravel|gravier/i.test(r.materialName || ''));
        var sand = recipe.find(r => /sand|sable/i.test(r.materialName || ''));
        if (concasse && Number(concasse.qtyPerBatch) > 0) updated.concasseWheelbarrows = Number(concasse.qtyPerBatch);
        if (gravel) updated.gravelWheelbarrows = Number(gravel.qtyPerBatch) || 0;
        if (sand) updated.sandWheelbarrows = Number(sand.qtyPerBatch) || 0;
      } else {
        updated.productId = '';
      }
    }
    updated.laborPot = computeActualPot(updated);
    setProductionData(updated);
  };

  // Toggle half/full day — also updates laborPot to the actual payout
  var handleHalfDayToggle = (halfDayField, value) => {
    var updated = _objectSpread(_objectSpread({}, productionData), {}, {
      [halfDayField]: value === 'half'
    });
    updated.laborPot = computeActualPot(updated);
    setProductionData(updated);
  };
  var handleSave = /*#__PURE__*/function () {
    var _ref9 = _asyncToGenerator(function* () {
      if (isSubmitting) return;

      // Validation - ensure all critical fields are filled
      var totalBlocks = (productionData.sackDetails || []).reduce((a, b) => a + (parseInt(b) || 0), 0);
      var hasMissingBlocks = productionData.sacksUsed > 0 && (productionData.sackDetails.length < productionData.sacksUsed || productionData.sackDetails.some(val => !val || parseInt(val) <= 0));
      if (!productionData.machineNo) {
        react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.warning("Please enter Machine No.");
        return;
      }
      if (!productionData.blockType) {
        react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.warning("Please select Block Type.");
        return;
      }
      if (!productionData.operatorName) {
        react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.warning("Please select an Operator.");
        return;
      }
      if (!productionData.sacksUsed || productionData.sacksUsed <= 0) {
        react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.warning("Please enter Sacks of Cement.");
        return;
      }
      if (!productionData.concasseWheelbarrows || parseFloat(productionData.concasseWheelbarrows) <= 0) {
        react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.warning("Please enter Wheelbarrow Concasse (per sack).");
        return;
      }
      if (totalBlocks <= 0) {
        react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.warning("Please enter at least one block count in Production per Sack section.");
        return;
      }
      if (hasMissingBlocks) {
        react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.warning("Some sacks are missing block counts. Please fill all sack details.");
        return;
      }
      setIsSubmitting(true);
      try {
        // 15 wheelbarrow = 1m3
        var wbFactor = (configs === null || configs === void 0 ? void 0 : configs.wheelbarrowPerM3) || 15;
        var concasseM3 = productionData.concasseWheelbarrows * productionData.sacksUsed / wbFactor;
        var gravelM3 = productionData.gravelWheelbarrows * productionData.sacksUsed / wbFactor;
        var sandM3 = productionData.sandWheelbarrows * productionData.sacksUsed / wbFactor;

        // Direct Material Cost
        var totalMatCost = 0;
        if (configs) {
          totalMatCost = (productionData.cementUsed || productionData.sacksUsed || 0) * (configs.cementPrice || 0) + concasseM3 * (configs.concassePrice || 0) + gravelM3 * (configs.gravelPrice || 0) + sandM3 * (configs.sandPrice || 0);
        }
        var _posRate = yield fetchPosRate();
        var actualLaborPot = computeActualPot(productionData); // crew-only
        var mixerWorkersOnDay = allMixerRecords.filter(m => m.date === productionData.date);
        var weightedMixerCount = mixerWorkersOnDay.length > 0 ? mixerWorkersOnDay.reduce((sum, m) => sum + (m.halfDay ? 0.5 : 1), 0) : 1;
        var mixerShare = (productionData.sacksUsed || 0) * ((configs === null || configs === void 0 ? void 0 : configs.mixerRatePerSack) || _utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .DEFAULT_MIXER_RATE */ .bI) * weightedMixerCount;
        var totalLaborFC = actualLaborPot + mixerShare;
        var laborPotUSD = totalLaborFC / _posRate;

        // Overhead Calculation (v3.7.67 — include current machine so 2nd/3rd machine doesn't double-count)
        var dailyOverhead = configs ? ((parseFloat(configs.rentPrice) || 0) + (parseFloat(configs.taxesPrice) || 0) + (parseFloat(configs.fuelPrice) || 0) + (parseFloat(configs.transportPrice) || 0) + (parseFloat(configs.commissionPrice) || 0) + (parseFloat(configs.supervisorSalary) || 0) + (parseFloat(configs.staffWages) || 0)) / 26 : 0;
        var machinesOnDateSnapshot = new Set(rawRecentProductions.filter(rec => rec.date === productionData.date).map(rec => rec.machineNo));
        if (productionData.machineNo) machinesOnDateSnapshot.add(productionData.machineNo);
        var totalMachinesOnDate = Math.max(machinesOnDateSnapshot.size, 1);
        var overheadShare = dailyOverhead / totalMachinesOnDate;
        var matchedProduct = (0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .findProductForRecord */ .lq)(factoryProducts, productionData);
        var expectedYield = (0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .computeExpectedYield */ .ZD)(matchedProduct, productionData.sacksUsed);
        var yieldVariance = expectedYield.min > 0 ? totalBlocks - expectedYield.min : 0;
        var serverId = productionData.id || productionData._id;
        var payload = _objectSpread(_objectSpread({}, productionData), {}, {
          productId: (matchedProduct === null || matchedProduct === void 0 ? void 0 : matchedProduct._id) || productionData.productId || '',
          recipeSnapshot: Array.isArray(matchedProduct === null || matchedProduct === void 0 ? void 0 : matchedProduct.recipe) ? matchedProduct.recipe : [],
          expectedYieldMin: expectedYield.min,
          expectedYieldMax: expectedYield.max,
          yieldVariance,
          totalBlocks,
          concasseM3,
          gravelM3,
          sandM3,
          laborPot: actualLaborPot,
          laborPotUSD,
          totalMatCost,
          overheadSnapshot: overheadShare,
          totalCost: totalMatCost + laborPotUSD + overheadShare
        });
        if (serverId) {
          payload.id = serverId;
          payload._id = serverId;
          yield axios__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A.put("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/update-block-production/").concat(serverId), payload);
          react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.success("Production run updated successfully!");
        } else {
          yield axios__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/create-block-production"), payload);
          react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.success("Production run recorded successfully!");
        }

        // INSTANT UI SYNC - No reload
        yield fetchMisc();
        setProductionData(_objectSpread(_objectSpread({}, productionData), {}, {
          machineNo: "",
          operatorName: "",
          helper1: "",
          helper2: "",
          helper3: "",
          halfDayOperator: false,
          halfDayHelper1: false,
          halfDayHelper2: false,
          halfDayHelper3: false,
          blockType: "",
          productId: "",
          sacksUsed: 0,
          sackDetails: [],
          concasseWheelbarrows: 0,
          gravelWheelbarrows: 0,
          sandWheelbarrows: 0,
          laborPot: 0,
          id: null,
          _id: null
        }));
      } catch (error) {
        var _error$response;
        react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.error((error === null || error === void 0 || (_error$response = error.response) === null || _error$response === void 0 || (_error$response = _error$response.data) === null || _error$response === void 0 ? void 0 : _error$response.message) || "Error saving production run");
      } finally {
        setIsSubmitting(false);
      }
    });
    return function handleSave() {
      return _ref9.apply(this, arguments);
    };
  }();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      width: '100%',
      minHeight: '100vh',
      overflowX: 'hidden'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_6__/* ["default"] */ .Ay, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_7__/* ["default"] */ .A, {
    position: "fixed",
    sx: {
      zIndex: theme => theme.zIndex.drawer + 1,
      backgroundColor: '#30368a'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    color: "inherit",
    onClick: toggleDrawer,
    edge: "start",
    sx: {
      mr: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Menu__WEBPACK_IMPORTED_MODULE_29__/* ["default"] */ .A, null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "h6",
    noWrap: true,
    sx: {
      flexGrow: 1
    }
  }, "FACTORY \u2014 Production Entry"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_NotificationVIewInfo__WEBPACK_IMPORTED_MODULE_30__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_MessageAdminView__WEBPACK_IMPORTED_MODULE_31__/* ["default"] */ .A, {
    name: user.data.userName,
    role: user.data.role
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    sx: {
      marginLeft: '10px',
      marginRight: '10px'
    }
  }, user.data.userName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    color: "inherit",
    onClick: handleLogout
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_NetworkLogoutIcon__WEBPACK_IMPORTED_MODULE_32__/* ["default"] */ .A, {
    style: {
      color: 'white'
    }
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_11__/* ["default"] */ .Ay, {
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
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      overflow: 'auto'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_12__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_component_SidebarDash__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A, {
    onView5: 5
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(MainContent, {
    open: sideBar
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A, null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      mt: 2,
      width: '100%',
      px: 0,
      m: 0
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    container: true,
    spacing: 1
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    sx: {
      p: 4,
      borderRadius: 2,
      boxShadow: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "h6",
    gutterBottom: true
  }, "Production Run Details - Standardized"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_LocalizationProvider__WEBPACK_IMPORTED_MODULE_43__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_44__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_45__/* .DatePicker */ .l, {
    label: "Date",
    value: dayjs__WEBPACK_IMPORTED_MODULE_38___default()(productionData.date),
    onChange: newValue => setProductionData(_objectSpread(_objectSpread({}, productionData), {}, {
      date: newValue ? newValue.format('YYYY-MM-DD') : ""
    })),
    format: "DD/MM/YYYY",
    slotProps: {
      textField: {
        fullWidth: true
      }
    }
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    fullWidth: true,
    label: "Machine No.",
    value: productionData.machineNo,
    onChange: e => setProductionData(_objectSpread(_objectSpread({}, productionData), {}, {
      machineNo: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    fullWidth: true,
    options: productTypeOptions,
    value: productionData.blockType || null,
    onChange: (e, newValue) => handlePersonnelChange('blockType', newValue || ""),
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, _extends({}, params, {
      label: "Product"
    })),
    isOptionEqualToValue: (option, value) => option === value
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    fullWidth: true,
    options: getAvailableEmployees('operatorName'),
    getOptionLabel: option => option.employeeName || "",
    value: employees.find(e => e.employeeName === productionData.operatorName) || null,
    onChange: (e, newValue) => handlePersonnelChange('operatorName', newValue ? newValue.employeeName : ""),
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, _extends({}, params, {
      label: "Operator"
    }))
  }), productionData.operatorName && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    value: productionData.halfDayOperator ? 'half' : 'full',
    exclusive: true,
    onChange: (e, val) => val && handleHalfDayToggle('halfDayOperator', val),
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "full",
    sx: {
      px: 1.5,
      color: 'success.main'
    }
  }, "Full"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "half",
    sx: {
      px: 1.5,
      color: 'warning.main'
    }
  }, "\xBD Day")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    fullWidth: true,
    options: getAvailableEmployees('helper1'),
    getOptionLabel: option => option.employeeName || "",
    value: employees.find(e => e.employeeName === productionData.helper1) || null,
    onChange: (e, newValue) => handlePersonnelChange('helper1', newValue ? newValue.employeeName : ""),
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, _extends({}, params, {
      label: "Helper 1"
    }))
  }), productionData.helper1 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    value: productionData.halfDayHelper1 ? 'half' : 'full',
    exclusive: true,
    onChange: (e, val) => val && handleHalfDayToggle('halfDayHelper1', val),
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "full",
    sx: {
      px: 1.5,
      color: 'success.main'
    }
  }, "Full"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "half",
    sx: {
      px: 1.5,
      color: 'warning.main'
    }
  }, "\xBD Day")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    fullWidth: true,
    options: getAvailableEmployees('helper2'),
    getOptionLabel: option => option.employeeName || "",
    value: employees.find(e => e.employeeName === productionData.helper2) || null,
    onChange: (e, newValue) => handlePersonnelChange('helper2', newValue ? newValue.employeeName : ""),
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, _extends({}, params, {
      label: "Helper 2"
    }))
  }), productionData.helper2 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    value: productionData.halfDayHelper2 ? 'half' : 'full',
    exclusive: true,
    onChange: (e, val) => val && handleHalfDayToggle('halfDayHelper2', val),
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "full",
    sx: {
      px: 1.5,
      color: 'success.main'
    }
  }, "Full"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "half",
    sx: {
      px: 1.5,
      color: 'warning.main'
    }
  }, "\xBD Day")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 6
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_16__/* ["default"] */ .A, {
    fullWidth: true,
    options: getAvailableEmployees('helper3'),
    getOptionLabel: option => option.employeeName || "",
    value: employees.find(e => e.employeeName === productionData.helper3) || null,
    onChange: (e, newValue) => handlePersonnelChange('helper3', newValue ? newValue.employeeName : ""),
    renderInput: params => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, _extends({}, params, {
      label: "Helper 3"
    }))
  }), productionData.helper3 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_17__/* ["default"] */ .A, {
    value: productionData.halfDayHelper3 ? 'half' : 'full',
    exclusive: true,
    onChange: (e, val) => val && handleHalfDayToggle('halfDayHelper3', val),
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "full",
    sx: {
      px: 1.5,
      color: 'success.main'
    }
  }, "Full"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_18__/* ["default"] */ .A, {
    value: "half",
    sx: {
      px: 1.5,
      color: 'warning.main'
    }
  }, "\xBD Day")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
    sx: {
      my: 1
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    fullWidth: true,
    type: "number",
    label: "Sacks of Cement",
    value: productionData.sacksUsed,
    onChange: e => handleSackChange(e.target.value)
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    fullWidth: true,
    type: "number",
    label: "Wheelbarrow Concasse (per Sack)",
    value: productionData.concasseWheelbarrows,
    onChange: e => setProductionData(_objectSpread(_objectSpread({}, productionData), {}, {
      concasseWheelbarrows: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    fullWidth: true,
    type: "number",
    label: "Wheelbarrow Gravel (per Sack)",
    value: productionData.gravelWheelbarrows,
    onChange: e => setProductionData(_objectSpread(_objectSpread({}, productionData), {}, {
      gravelWheelbarrows: e.target.value
    }))
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 3
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    fullWidth: true,
    type: "number",
    label: "Wheelbarrow Sand (per Sack)",
    value: productionData.sandWheelbarrows,
    onChange: e => setProductionData(_objectSpread(_objectSpread({}, productionData), {}, {
      sandWheelbarrows: e.target.value
    }))
  })), productionData.sacksUsed > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "subtitle2"
  }, "Production per Sack (Blocks)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
    label: "Total Blocks: ".concat((productionData.sackDetails || []).reduce((sum, val) => sum + (parseInt(val) || 0), 0)),
    color: "primary",
    size: "small",
    sx: {
      fontWeight: 'bold'
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 2
    }
  }, (productionData.sackDetails || []).map((val, idx) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_15__/* ["default"] */ .A, {
    key: idx,
    label: "Sack ".concat(idx + 1),
    size: "small",
    type: "number",
    value: val,
    onChange: e => handleSackDetailChange(idx, e.target.value),
    sx: {
      width: 100
    }
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      p: 2,
      bgcolor: '#f0f0f0',
      borderRadius: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "caption"
  }, "Calculated Labor Pot"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "h6",
    color: "secondary"
  }, Math.round(computeActualPot(productionData) || 0).toLocaleString(), " FC")))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_21__/* ["default"] */ .A, {
    fullWidth: true,
    variant: "contained",
    size: "large",
    onClick: handleSave,
    sx: {
      mt: 3,
      bgcolor: '#30368a'
    },
    startIcon: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_33__/* ["default"] */ .A, null),
    disabled: isSubmitting
  }, isSubmitting ? "Saving..." : productionData.id || productionData._id ? "UPDATE PRODUCTION" : "RECORD PRODUCTION"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    sx: {
      p: 3,
      borderRadius: 2,
      boxShadow: 3
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      mb: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "h6"
  }, "Production Logs"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      alignItems: 'center',
      p: 1,
      border: '1px solid #ddd',
      borderRadius: 1
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "caption",
    fontWeight: "bold"
  }, "Period Filter:"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_LocalizationProvider__WEBPACK_IMPORTED_MODULE_43__/* .LocalizationProvider */ .$, {
    dateAdapter: _mui_x_date_pickers_AdapterDayjs__WEBPACK_IMPORTED_MODULE_44__/* .AdapterDayjs */ .R
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_45__/* .DatePicker */ .l, {
    label: "From",
    value: fromDate ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(fromDate) : null,
    onChange: newValue => setFromDate(newValue && newValue.isValid() ? newValue.format('YYYY-MM-DD') : null),
    format: "DD/MM/YYYY",
    slotProps: {
      textField: {
        size: 'small',
        sx: {
          width: 140
        }
      }
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_x_date_pickers_DatePicker__WEBPACK_IMPORTED_MODULE_45__/* .DatePicker */ .l, {
    label: "To",
    value: toDate ? dayjs__WEBPACK_IMPORTED_MODULE_38___default()(toDate) : null,
    onChange: newValue => setToDate(newValue && newValue.isValid() ? newValue.format('YYYY-MM-DD') : null),
    format: "DD/MM/YYYY",
    slotProps: {
      textField: {
        size: 'small',
        sx: {
          width: 140
        }
      }
    }
  })))), !fromDate || !toDate ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, {
    severity: "warning",
    sx: {
      mt: 2,
      bgcolor: '#fffde7',
      border: '1px solid #fff59d'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("b", null, "No Filter Active:"), " Please select a date range to view production logs.") : recentProductions.length === 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_22__/* ["default"] */ .A, {
    severity: "info",
    sx: {
      mt: 2
    }
  }, "No production runs found for this period.") : null, fromDate && toDate && recentProductions.length > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_23__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_24__/* ["default"] */ .A, {
    size: "small"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_25__/* ["default"] */ .A, {
    sx: {
      bgcolor: '#eee'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    sx: {
      fontWeight: 'bold'
    }
  }, "Date"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    sx: {
      fontWeight: 'bold'
    }
  }, "Machine"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    sx: {
      fontWeight: 'bold'
    }
  }, "Operator"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    sx: {
      fontWeight: 'bold'
    }
  }, "Block Type"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right",
    sx: {
      fontWeight: 'bold'
    }
  }, "Sacks"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right",
    sx: {
      fontWeight: 'bold'
    }
  }, "Blocks"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right",
    sx: {
      fontWeight: 'bold'
    }
  }, "Cost/Block ($)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right",
    sx: {
      fontWeight: 'bold'
    }
  }, "Actions"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_28__/* ["default"] */ .A, null, recentProductions.map(r => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_26__/* ["default"] */ .A, {
    key: r._id || r.id
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, dayjs__WEBPACK_IMPORTED_MODULE_38___default()(r.date).format('DD/MM/YYYY')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, r.machineNo), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, r.operatorName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, null, r.blockType), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, r.sacksUsed), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, r.totalBlocks), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, "$", (r.totalBlocks > 0 ? (parseFloat(r.totalCost) || 0) / r.totalBlocks : 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A, {
    align: "right"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    size: "small",
    color: "primary",
    onClick: () => setProductionData(r)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_35__/* ["default"] */ .A, {
    fontSize: "small"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_9__/* ["default"] */ .A, {
    size: "small",
    color: "error",
    onClick: /*#__PURE__*/_asyncToGenerator(function* () {
      if (yield (0,_utils_nonBlockingDialog__WEBPACK_IMPORTED_MODULE_48__/* .confirmAction */ .fN)("Delete this record?")) {
        var serverId = r._id || r.id;

        // Optimistically update UI
        var backup = [...rawRecentProductions];
        setRawRecentProductions(prev => prev.filter(item => (item._id || item.id) !== serverId));
        react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.success("Record deleted");
        try {
          if (typeof serverId === 'string' && serverId.length > 10) {
            yield axios__WEBPACK_IMPORTED_MODULE_40__/* ["default"] */ .A.post("".concat(_apiConfig__WEBPACK_IMPORTED_MODULE_46__/* .ENDPOINT_URL */ .m, "/delete-block-production"), {
              id: serverId
            });
          }
          // Refresh state to ensure perfect sync
          fetchMisc().catch(() => {});
        } catch (err) {
          var _err$response;
          console.error("Delete failed", err);
          react_toastify__WEBPACK_IMPORTED_MODULE_37__/* .toast */ .oR.error((err === null || err === void 0 || (_err$response = err.response) === null || _err$response === void 0 || (_err$response = _err$response.data) === null || _err$response === void 0 ? void 0 : _err$response.message) || "Server update failed");
          // Rollback on failure
          setRawRecentProductions(backup);
        }
      }
    })
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_34__/* ["default"] */ .A, {
    fontSize: "small"
  })))))))), fromDate && toDate && recentProductions.length > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      mt: 3,
      p: 2,
      bgcolor: '#f0fdf4',
      border: '1px solid #bbf7d0',
      borderRadius: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "subtitle2",
    fontWeight: "bold",
    color: "#166534",
    gutterBottom: true
  }, "Period Summary"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2,
    alignItems: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 4
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "body2",
    color: "#15803d"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("b", null, "Total Cement Sacks:"), " ", productionSummary.totalSacks)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12,
    sm: 8
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      gap: 1,
      flexWrap: 'wrap',
      alignItems: 'center'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "body2",
    color: "#15803d"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("b", null, "Blocks Produced:")), Object.entries(productionSummary.blocksByType).map(_ref1 => {
    var _ref10 = _slicedToArray(_ref1, 2),
      type = _ref10[0],
      count = _ref10[1];
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_20__/* ["default"] */ .A, {
      key: type,
      label: "".concat(type, ": ").concat(count.toLocaleString()),
      size: "small",
      sx: {
        bgcolor: '#dcfce7',
        color: '#166534',
        fontWeight: 'bold'
      }
    });
  }))))))), recentProductions.length > 0 && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    item: true,
    xs: 12
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
    sx: {
      p: 3,
      borderRadius: 2,
      boxShadow: 3,
      bgcolor: '#f9fbe7',
      border: '1px solid #c5e1a5'
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
    sx: {
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      mb: 2
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
    variant: "h6"
  }, "\uD83D\uDCCA Transparent Breakdown \u2014 Who Earned What")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
    container: true,
    spacing: 2
  }, recentProductions.map(r => {
    var workersList = [{
      name: r.operatorName,
      half: r.halfDayOperator || false,
      role: '👷 Operator'
    }, {
      name: r.helper1,
      half: r.halfDayHelper1 || false,
      role: '🔧 Helper 1'
    }, {
      name: r.helper2,
      half: r.halfDayHelper2 || false,
      role: '🔧 Helper 2'
    }, {
      name: r.helper3,
      half: r.halfDayHelper3 || false,
      role: '🔧 Helper 3'
    }].filter(w => w.name);
    var workerCount = workersList.length;
    var prodDoc = (0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .findProductForRecord */ .lq)(factoryProducts, r);
    var standardSpots = Number(prodDoc === null || prodDoc === void 0 ? void 0 : prodDoc.standardSpots) || 3;
    var unitShare = (0,_utils_blockFactoryCalc__WEBPACK_IMPORTED_MODULE_47__/* .calculateWorkerShare */ .wh)(r.blockType, r.sacksUsed || 0, standardSpots, false, configs === null || configs === void 0 ? void 0 : configs.laborRates, prodDoc, r.totalBlocks || 0);
    var detailedWorkers = workersList.map(w => {
      var share = w.half ? unitShare / 2 : unitShare;
      return _objectSpread(_objectSpread({}, w), {}, {
        share
      });
    });
    var machinePayout = detailedWorkers.reduce((sum, w) => sum + w.share, 0);
    var totalLaborPot = machinePayout;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_13__/* ["default"] */ .Ay, {
      item: true,
      xs: 12,
      md: 6,
      key: r._id || r.id
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_14__/* ["default"] */ .A, {
      sx: {
        p: 2,
        border: '1px solid #aed581',
        borderRadius: 2
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        justifyContent: 'space-between',
        mb: 1
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
      variant: "subtitle2",
      fontWeight: "bold"
    }, "Machine ", r.machineNo, " \u2014 ", r.blockType), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
      variant: "caption",
      color: "textSecondary"
    }, dayjs__WEBPACK_IMPORTED_MODULE_38___default()(r.date).format('DD/MM/YYYY'), " \xB7 ", r.sacksUsed, " sacks \xB7 ", r.totalBlocks, " units")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
      sx: {
        textAlign: 'right'
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
      variant: "caption",
      color: "textSecondary"
    }, "Machine Crew Labor Pot (excl. Mixer)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
      variant: "body1",
      fontWeight: "bold",
      color: "success.main"
    }, Math.round(totalLaborPot || 0).toLocaleString(), " FC"))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_19__/* ["default"] */ .A, {
      sx: {
        my: 1
      }
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
      variant: "caption",
      color: "textSecondary",
      display: "block",
      mb: 1
    }, "Unit Share: ", /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("b", null, Math.round(unitShare).toLocaleString(), " FC"), " (based on ", standardSpots, " spots per run)"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
      sx: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 1
      }
    }, detailedWorkers.map((w, wi) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_5__/* ["default"] */ .A, {
      key: wi,
      sx: {
        p: 1,
        bgcolor: '#e8f5e9',
        borderRadius: 1,
        border: '1px solid #a5d6a7',
        minWidth: 140
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
      variant: "caption",
      color: "textSecondary"
    }, w.role), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
      variant: "body2",
      fontWeight: "bold"
    }, w.name, " ", w.half && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
      style: {
        color: '#ff9800',
        fontSize: '0.8em'
      }
    }, "(\xBD Day)")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_mui_material__WEBPACK_IMPORTED_MODULE_10__/* ["default"] */ .A, {
      variant: "body2",
      color: "success.main"
    }, "+", Math.round(w.share || 0).toLocaleString(), " FC"))))));
  }))))))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (BlockProductionView);
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "default", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 91396
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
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

/***/ }

}]);