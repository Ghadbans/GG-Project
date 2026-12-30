import React, { useState, useRef, useEffect } from 'react'
import { setCredentials } from './features/auth/authSlice';
import './css/Login.css'
import './css/Side.css'
import { NavLink, useNavigate } from 'react-router-dom'
import LockIcon from '@mui/icons-material/Lock';
import Image from './img/Images4.png'
import { Person, VisibilityOff, Business } from '@mui/icons-material';
import LoadingView from './component/LoadingView';
import { jwtDecode } from 'jwt-decode';
import { useLoginMutation } from './app/api/apiSlice';
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUser, setUser } from './features/auth/authSlice';
import { Checkbox, Modal, Box, Typography, Button, FormControl, Select, MenuItem, InputLabel, TextField } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import axios from 'axios';
import { cachedGet, clearAllCache } from './utils/apiCache';
import { ENDPOINT_URL, API_BASE_URL } from './apiConfig';


const isInstalledApp = typeof window !== 'undefined' && Boolean(window.electron || (typeof navigator !== 'undefined' && /electron/i.test(navigator.userAgent)) || (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches));

function Loginadmin() {
	useEffect(() => {
		const fetchData = async () => {
			// Online-only: No need to pre-cache data into Dexie
		}
		fetchData()
	}, [])
	const [checkUser, setCheckUser] = useState(
		localStorage.getItem('Check') === 'true'
	);
	const [employeeName, setEmployeeName] = useState(
		localStorage.getItem('Check') === 'true' ? (localStorage.getItem('UserNameInfo') || '') : ''
	);
	const [password, setPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [companyCode, setCompanyCode] = useState(() => {
		try {
			const params = new URLSearchParams(window.location.search);
			return (params.get('company') || '').trim();
		} catch (_) {
			return '';
		}
	});
	const [showCompanyCode] = useState(() => {
		try {
			const params = new URLSearchParams(window.location.search);
			return Boolean((params.get('company') || '').trim());
		} catch (_) {
			return false;
		}
	});

	const handleClickShowPassword = () => {
		setShowPassword(!showPassword)
	};
	const navigate = useNavigate();
	useEffect(() => {
		// Rule 220: Never auto-login from stored tokens on fresh launch; clear any legacy password entry.
		try {
			localStorage.removeItem('UserPassInfo');
		} catch (_) {}
	}, []);
	const [login, { data }] = useLoginMutation();
	const [isLoading, setIsLoading] = useState(false);
	const [isErrorLoading, setIsErrorLoading] = useState(false);
	const [errorMsg, setErrorMsg] = useState(null);

	const [showBranchModal, setShowBranchModal] = useState(false);
	const [showFirstLoginPwModal, setShowFirstLoginPwModal] = useState(false);
	const [newPermanentPassword, setNewPermanentPassword] = useState('');
	const [confirmPermanentPassword, setConfirmPermanentPassword] = useState('');
	const [pwChangeError, setPwChangeError] = useState('');
	const [pwChangeSaving, setPwChangeSaving] = useState(false);
	const [availableBranches, setAvailableBranches] = useState([{ branchId: 'HQ', branchName: 'HeadQuarters' }]);
	const [selectedBranch, setSelectedBranch] = useState('HQ');
	const [tempUserData, setTempUserData] = useState(null);

	useEffect(() => {
		localStorage.setItem('Check', checkUser ? 'true' : 'false')
	}, [checkUser])

	const handleCheck = () => {
		const next = !checkUser;
		setCheckUser(next);
		if (next) {
			localStorage.setItem('UserNameInfo', employeeName);
			localStorage.removeItem('UserPassInfo');
		} else {
			localStorage.removeItem('UserNameInfo');
			localStorage.removeItem('UserPassInfo');
		}
	}

	const handleChangeUser = (e) => {
		setEmployeeName(e.target.value)
		if (checkUser) {
			localStorage.setItem('UserNameInfo', e.target.value)
		}
	}
	const handleChangePass = (e) => {
		setPassword(e.target.value)
		localStorage.removeItem('UserPassInfo');
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		if (isLoading) return;

		try {
			setIsLoading(true);
			// Purge any cached data or legacy unscoped notification/message keys before signing in
			try {
				clearAllCache();
				localStorage.removeItem('ArrayNotification');
				localStorage.removeItem('badgeNotification');
				localStorage.removeItem('badgeMessage');
				localStorage.removeItem('lastSeenMessageId');
			} catch (_) {}
			const trimmedCode = String(companyCode || '').trim();
			const userData = await login({
				employeeName,
				password,
				...(trimmedCode ? { companyCode: trimmedCode } : {}),
			}).unwrap()
			if (userData && userData.token) {
				sessionStorage.setItem('token', userData.token);
			}
			await new Promise((resolve) => setTimeout(resolve, 500));
			const user = jwtDecode(userData.token);
			const nextTempUserData = { user, userData };
			setTempUserData(nextTempUserData);

			let resolvedBranches = [{ branchId: 'HQ', branchName: 'HeadQuarters' }];
			let defaultBranchId = 'HQ';

			// Fetch Branches logic
			try {
				const profileRes = await axios.get(`${ENDPOINT_URL}/companyProfile`);
				let allBranches = [{ branchId: 'HQ', branchName: 'HeadQuarters' }];
				if (profileRes.data && profileRes.data.data && profileRes.data.data.length > 0) {
					const profile = profileRes.data?.data?.[0];
					if (profile.branches && profile.branches.length > 0) {
						allBranches = profile.branches;
					}
				}

				// If CEO, give all. Else fetch GrantAccess.
				let role = user?.role || user?.data?.role;
				if (!role) {
					try {
						const empRes = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${user.userId}`);
						role = empRes.data?.data?.role;
					} catch (e) {
						console.error("Error fetching role", e);
					}
				}

				if (employeeName && employeeName.trim().toUpperCase() === 'GG') {
					resolvedBranches = [...allBranches];
					defaultBranchId = resolvedBranches[0] ? resolvedBranches[0].branchId : 'HQ';
					setAvailableBranches(resolvedBranches);
					setSelectedBranch(defaultBranchId);
				} else {
					// Fetch Grant Access for this user
					const accessRes = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
					const myAccess = accessRes.data.data.slice().reverse().find(a => a.userID === user.userId);
					if (myAccess && myAccess.branches && myAccess.branches.length > 0) {
						const myBranches = allBranches.filter(b => myAccess.branches.includes(b.branchName) || myAccess.branches.includes(b.branchId));
						if (myBranches.length > 0) {
							resolvedBranches = myBranches;
							defaultBranchId = myBranches[0].branchId;
							setAvailableBranches(myBranches);
							setSelectedBranch(defaultBranchId);
						} else {
							localStorage.removeItem('token');
							sessionStorage.removeItem('token');
							setIsErrorLoading(true);
							setErrorMsg('Your account has not been assigned to any branch. Please contact your administrator.');
							return;
						}
					} else if (String(role || '').toUpperCase() === 'CEO') {
						resolvedBranches = [...allBranches];
						defaultBranchId = resolvedBranches[0] ? resolvedBranches[0].branchId : 'HQ';
						setAvailableBranches(resolvedBranches);
						setSelectedBranch(defaultBranchId);
					} else {
						localStorage.removeItem('token');
						setIsErrorLoading(true);
						setErrorMsg('Your account has not been assigned to any branch. Please contact your administrator.');
						return;
					}
				}

			} catch (err) {
				console.error('Error fetching branches/access', err);
			}

			if (userData?.mustChangePassword || user?.mustChangePassword) {
				setNewPermanentPassword('');
				setConfirmPermanentPassword('');
				setPwChangeError('');
				setShowFirstLoginPwModal(true);
			} else if (resolvedBranches.length <= 1) {
				finalizeLoginNavigation(nextTempUserData, defaultBranchId);
			} else {
				setShowBranchModal(true);
			}

		} catch (error) {
			console.log(error)
			// Rule 241: Redirect PENDING_VERIFICATION users straight to the #/erp OTP verification screen
			const errCode = error?.data?.code || error?.response?.data?.code;
			if (errCode === 'EMAIL_NOT_VERIFIED') {
				const errPayload = error?.data || error?.response?.data || {};
				try {
					localStorage.setItem(
						'gg_pending_erp_verification',
						JSON.stringify({
							step: 'verify_otp',
							email: errPayload.email || '',
							loginUsername: errPayload.loginUsername || String(employeeName || '').trim().toLowerCase(),
							companyCode: errPayload.companyCode || '',
							hasPassword: false,
						})
					);
				} catch (_) {}
				navigate('/erp');
				return;
			}
			setIsErrorLoading(true);
			await new Promise((resolve) => setTimeout(resolve, 500));
			const backendMsg = error?.data?.message || error?.data?.error || error?.message || (typeof error === 'string' ? error : null);
			setErrorMsg(backendMsg || 'An Error Has Occurred, Try Again');
		} finally {
			setIsLoading(false)
			setIsErrorLoading(false)
		}
	}

	const finalizeLoginNavigation = (payload, branchIdToUse) => {
		if (!payload) return;
		const { user, userData } = payload;
		sessionStorage.setItem('user', user.userId);
		sessionStorage.setItem('token', userData.token);
		if (checkUser) {
			localStorage.setItem('UserNameInfo', employeeName || user?.employeeName || '');
			if (companyCode && companyCode.trim()) {
				localStorage.setItem('CompanyCodeInfo', companyCode.trim());
			} else {
				localStorage.removeItem('CompanyCodeInfo');
			}
		} else {
			localStorage.removeItem('UserNameInfo');
			localStorage.removeItem('CompanyCodeInfo');
		}
		localStorage.removeItem('UserPassInfo');
		localStorage.setItem('activeSidebarMenu', '1');
		localStorage.setItem('activeSidebarMenuE2', '1');
		localStorage.setItem('selectedBranch', branchIdToUse || selectedBranch || 'HQ');

		setEmployeeName('');
		setPassword('');
		setShowBranchModal(false);
		navigate('/AdminHome');
	};

	const handleFirstLoginPasswordSubmit = async (e) => {
		e.preventDefault();
		if (newPermanentPassword.length < 6) {
			setPwChangeError('New password must be at least 6 characters long.');
			return;
		}
		if (newPermanentPassword !== confirmPermanentPassword) {
			setPwChangeError('Passwords do not match.');
			return;
		}
		setPwChangeSaving(true);
		setPwChangeError('');
		try {
			await axios.post(`${API_BASE_URL}/auth/first-login-password`, {
				newPassword: newPermanentPassword
			});
			setShowFirstLoginPwModal(false);
			if (availableBranches.length <= 1) {
				const singleBranchId = selectedBranch || availableBranches[0]?.branchId || 'HQ';
				finalizeLoginNavigation(tempUserData, singleBranchId);
			} else {
				setShowBranchModal(true);
			}
		} catch (err) {
			setPwChangeError(err?.response?.data?.message || 'Failed to update password. Please try again.');
		} finally {
			setPwChangeSaving(false);
		}
	};

	const handleBranchSelectSubmit = () => {
		finalizeLoginNavigation(tempUserData, selectedBranch);
	}

	const handleKeyDown = (e) => {
		if (e.key === 'Enter') {
			handleSubmit(e);
		}
	};
	return (
		<div>
			<div className="limiter">
				<div className="container-login100">
					<div className="wrap-login100">
						<div className='brand-header-block'>
							<div className='brand-lockup brand-lockup-opt3'>
								<span className='brand-logo-link'>
									<img src={Image} className='brand-logo-img' alt="GG ERP Logo" />
								</span>
								<span className='brand-divider' aria-hidden='true' />
								<div className='brand-wordmark-stack'>
									<span className='brand-wordmark-gg'>GG</span>
									<span className='brand-wordmark-erp'>ERP</span>
								</div>
							</div>
							<p className='brand-tagline'>FIELD OPERATION &amp; WORKFORCE MANAGEMENT</p>
						</div>
						<div className='login-avatar-ring' aria-hidden='true'>
							<Person />
						</div>
						<form onSubmit={handleSubmit} className="login100-form">
							{errorMsg && (
								<p className='login-error-banner'>
									{errorMsg}
								</p>
							)}
							<div className="wrap-input100">
								<input required className="input100 no-uppercase" type="text" name="employeeName" placeholder="Username / Email" value={employeeName} onChange={handleChangeUser} onKeyDown={handleKeyDown} autoCapitalize="none" autoCorrect="off" spellCheck="false" style={{ textTransform: 'none' }} />
								<span className="focus-input100"></span>
								<span className="symbol-input100">
									<Person />
								</span>
							</div>
							<div className="wrap-input100">
								<input required className="input100 no-uppercase" type={showPassword ? 'text' : 'password'} data-password-field="true" name="password" autoComplete="current-password" placeholder="Password" value={password} onChange={handleChangePass} onKeyDown={handleKeyDown} autoCapitalize="none" autoCorrect="off" spellCheck="false" style={{ textTransform: 'none' }} />
								<span className="focus-input100"></span>
								<span className="symbol-input100">
									<LockIcon />
									<button type='button' onClick={handleClickShowPassword} aria-label={showPassword ? 'Hide password' : 'Show password'}>
										{showPassword ? <Visibility /> : <VisibilityOff />}
									</button>
								</span>
							</div>
							{showCompanyCode && (
								<div className="wrap-input100">
									<input className="input100 no-uppercase" type="text" name="companyCode" placeholder="Company Code (optional)" value={companyCode} onChange={(e) => setCompanyCode(e.target.value)} onKeyDown={handleKeyDown} autoCapitalize="none" autoCorrect="off" spellCheck="false" style={{ textTransform: 'none' }} />
									<span className="focus-input100"></span>
									<span className="symbol-input100">
										<Business />
									</span>
								</div>
							)}
							<div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', width: '100%' }}>
								<label className="login-remember-row" style={{ cursor: 'pointer', width: 'auto' }}>
									<Checkbox
										checked={checkUser}
										onChange={handleCheck}
										size="small"
										sx={{
											color: 'rgba(226, 232, 240, 0.72)',
											p: '4px 8px 4px 0',
											'&.Mui-checked': { color: '#60a5fa' }
										}}
									/>
									<span>Remember Me</span>
								</label>
							</div>
							<div className="container-login100-form-btn">
								<button type='submit' className="login100-form-btn">LOGIN</button>
							</div>
						</form>
						<div className="login-footer-links">
							<span className="txt1">Forgot Password?</span>
							<span className="txt2">Contact The Admin</span>
						</div>
						<div style={{ textAlign: 'center', marginTop: '8px' }}>
							<NavLink to="/erp" style={{ color: '#93c5fd', fontSize: '0.78rem', fontWeight: 700, textDecoration: 'none' }}>
								New to GG ERP? Start 7-Day Free Trial
							</NavLink>
						</div>
						{!isInstalledApp && (
							<a
								href="https://api.globalgate.sarl/download"
								target="_blank"
								rel="noopener noreferrer"
								className="login-download-link"
							>
								Download Mobile &amp; Desktop App
							</a>
						)}
					</div>
				</div>
			</div>

			<Modal disableEnforceFocus disableRestoreFocus
				open={showBranchModal}
				onClose={() => {}}
				aria-labelledby="branch-modal-title"
			>
				<Box sx={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					width: 400,
					bgcolor: 'background.paper',
					boxShadow: 24,
					p: 4,
					borderRadius: 2
				}}>
					<Typography id="branch-modal-title" variant="h6" component="h2" mb={2}>
						Select Branch
					</Typography>
					<FormControl fullWidth size="small">
						<InputLabel>Branch</InputLabel>
						<Select
							value={selectedBranch}
							label="Branch"
							onChange={(e) => setSelectedBranch(e.target.value)}
						>
								{availableBranches.map(branch => (
									<MenuItem key={branch.branchId} value={branch.branchId}>
										{branch.branchId} - {branch.branchName}
									</MenuItem>
								))}
						</Select>
					</FormControl>
					<Box mt={3} display="flex" justifyContent="flex-end">
						<Button variant="contained" color="primary" onClick={handleBranchSelectSubmit}>
							Continue
						</Button>
					</Box>
				</Box>
			</Modal>

			<Modal disableEnforceFocus disableRestoreFocus
				open={showFirstLoginPwModal}
				onClose={() => {}}
				aria-labelledby="first-login-pw-title"
			>
				<Box sx={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					width: 420,
					maxWidth: '92vw',
					bgcolor: 'background.paper',
					boxShadow: 24,
					p: 3.5,
					borderRadius: 2
				}}>
					<Typography id="first-login-pw-title" variant="h6" fontWeight={700} mb={1}>
						Create Your Permanent Password
					</Typography>
					<Typography variant="body2" color="text.secondary" mb={2}>
						For your security, please replace your temporary password before entering the ERP.
					</Typography>
					{pwChangeError && (
						<Typography variant="caption" color="error" sx={{ display: 'block', mb: 1.5, fontWeight: 600 }}>
							{pwChangeError}
						</Typography>
					)}
					<Box component="form" autoComplete="off" onSubmit={handleFirstLoginPasswordSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
						<TextField
							required
							fullWidth
							size="small"
							type="password"
							autoComplete="new-password"
							inputProps={{ 'data-password-field': 'true', style: { textTransform: 'none' } }}
							label="New Password (min 6 chars)"
							value={newPermanentPassword}
							onChange={(e) => setNewPermanentPassword(e.target.value)}
						/>
						<TextField
							required
							fullWidth
							size="small"
							type="password"
							autoComplete="new-password"
							inputProps={{ 'data-password-field': 'true', style: { textTransform: 'none' } }}
							label="Confirm New Password"
							value={confirmPermanentPassword}
							onChange={(e) => setConfirmPermanentPassword(e.target.value)}
						/>
						<Button type="submit" variant="contained" disabled={pwChangeSaving} sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' } }}>
							{pwChangeSaving ? 'Saving...' : 'Save Permanent Password'}
						</Button>
					</Box>
				</Box>
			</Modal>
		</div>
	)
}

export default Loginadmin