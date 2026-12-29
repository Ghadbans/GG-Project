import React, { useState, useRef, useEffect } from 'react'
import { useDispatch } from 'react-redux';
import { setCredentials } from './features/auth/authSlice';
import './css/Login.css'
import './css/Side.css'
import { NavLink, useNavigate } from 'react-router-dom'
import LockIcon from '@mui/icons-material/Lock';
import Image from './img/Images4.png'
import { Person, Visibility, VisibilityOff, Business } from '@mui/icons-material';
import LoadingView from './component/LoadingView';
import { jwtDecode } from 'jwt-decode';
import { useLoginMutation } from './app/api/apiSlice';

import { Modal, Box, Typography, Button, FormControl, Select, MenuItem, InputLabel } from '@mui/material';
import axios from 'axios';
import { cachedGet } from './utils/apiCache';
import { ENDPOINT_URL } from './apiConfig';

const isInstalledApp = typeof window !== 'undefined' && Boolean(window.electron || (typeof navigator !== 'undefined' && /electron/i.test(navigator.userAgent)) || (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches));

function Loginemployee() {
	const [employeeName, setEmployeeName] = useState('');
	const [password, setPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [companyCode, setCompanyCode] = useState('');
	const [showCompanyCode, setShowCompanyCode] = useState(false);
	const navigate = useNavigate();
	useEffect(() => {
		// Rule 220: Never auto-login from stored tokens on fresh launch.
		try {
			localStorage.removeItem('UserPassInfo');
		} catch (_) {}
	}, []);
	const [login, { data }] = useLoginMutation();

	const [isLoading, setIsLoading] = useState(false);
	const [isErrorLoading, setIsErrorLoading] = useState(false);
	const [errorMsg, setErrorMsg] = useState(null)

	const [showBranchModal, setShowBranchModal] = useState(false);
	const [availableBranches, setAvailableBranches] = useState([{ branchId: 'HQ', branchName: 'HeadQuarters' }]);
	const [selectedBranch, setSelectedBranch] = useState('HQ');
	const [tempUserData, setTempUserData] = useState(null);

	const handleSubmit = async (e) => {
		e.preventDefault()
		if (isLoading) return;
		try {
			setIsLoading(true);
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
			setTempUserData({ user, userData });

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

				const empRes = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${user.userId}`);
				const role = empRes.data.data.role;

				if (employeeName && employeeName.trim().toUpperCase() === 'GG') {
					setAvailableBranches([...allBranches]);
					setSelectedBranch(allBranches[0] ? allBranches[0].branchId : 'HQ');
				} else {
					const accessRes = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
					const myAccess = accessRes.data.data.slice().reverse().find(a => a.userID === user.userId);
					if (myAccess && myAccess.branches && myAccess.branches.length > 0) {
						const myBranches = allBranches.filter(b => myAccess.branches.includes(b.branchName) || myAccess.branches.includes(b.branchId));
						if (myBranches.length > 0) {
							setAvailableBranches(myBranches);
							setSelectedBranch(myBranches[0].branchId);
						} else {
							localStorage.removeItem('token');
							sessionStorage.removeItem('token');
							setIsErrorLoading(true);
							setErrorMsg('Your account has not been assigned to any branch. Please contact your administrator.');
							return;
						}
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

			setShowBranchModal(true);

		} catch (err) {
			setIsErrorLoading(true);
			await new Promise((resolve) => setTimeout(resolve, 500));
			const backendMsg = err?.data?.message || err?.data?.error || err?.message || (typeof err === 'string' ? err : null);
			setErrorMsg(backendMsg || 'An Error Has Occurred, Try Again');
		} finally {
			setIsLoading(false)
			setIsErrorLoading(false)
		}
	}

	const handleBranchSelectSubmit = () => {
		if (tempUserData) {
			const { user, userData } = tempUserData;
			sessionStorage.setItem('user', user.userId);
			sessionStorage.setItem('token', userData.token);
			localStorage.removeItem('UserPassInfo');
			localStorage.setItem('activeSidebarMenu', '1');
			localStorage.setItem('activeSidebarMenuE2', '1');
			localStorage.setItem('selectedBranch', selectedBranch);
			
			setEmployeeName('');
			setPassword('');
			setShowBranchModal(false);
			// The original navigates to /AdminHome, which seems wrong for employee but keeping original logic
			navigate('/AdminHome');
		}
	}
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
						{isLoading ? (<LoadingView />) : (<div style={{ width: '100%' }}> {isErrorLoading ? (<LoadingView />) : (<form onSubmit={handleSubmit} className="login100-form">
							<span className="login100-form-title">
								Employee Login
							</span>
							{errorMsg && (
								<p className='login-error-banner'>
									{errorMsg}
								</p>
							)}
							<div className="wrap-input100">
								<input required className="input100 no-uppercase" type="text" name="employeeName" placeholder="Username / Email" onChange={(e) => setEmployeeName(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck="false" style={{ textTransform: 'none' }} />
								<span className="focus-input100"></span>
								<span className="symbol-input100">
									<Person />
								</span>
							</div>
							<div className="wrap-input100">
								<input required className="input100 no-uppercase" type={showPassword ? 'text' : 'password'} name="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck="false" style={{ textTransform: 'none' }} />
								<span className="focus-input100"></span>
								<span className="symbol-input100">
									<LockIcon />
									<button type='button' onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
										{showPassword ? <Visibility /> : <VisibilityOff />}
									</button>
								</span>
							</div>
							{showCompanyCode && (
								<div className="wrap-input100">
									<input className="input100 no-uppercase" type="text" name="companyCode" placeholder="Company Code (optional)" value={companyCode} onChange={(e) => setCompanyCode(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck="false" style={{ textTransform: 'none' }} />
									<span className="focus-input100"></span>
									<span className="symbol-input100">
										<Business />
									</span>
								</div>
							)}
							<div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', marginBottom: '6px' }}>
								<button
									type="button"
									onClick={() => setShowCompanyCode((prev) => !prev)}
									style={{
										background: 'none',
										border: 'none',
										color: '#93c5fd',
										fontSize: '0.76rem',
										fontWeight: 600,
										cursor: 'pointer',
										padding: '2px 0',
									}}
								>
									{showCompanyCode ? 'Hide Company Code' : 'Company Code?'}
								</button>
							</div>
							<div className="container-login100-form-btn">
								<button type='submit' className="login100-form-btn">LOGIN</button>
							</div>
							<div className="login-footer-links">
								<span className="txt1">Forgot Password?</span>
								<span className="txt2">Contact The Admin</span>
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
						</form>)}
						</div>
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
		</div>
	)
}
export default Loginemployee