import { Request, Response } from 'express';
import { authService } from '@services/auth.service';
import { sendSuccess, sendCreated } from '@utils/response';
import { asyncHandler } from '@middleware/errorHandler';
import { extractIpAddress, extractUserAgent } from '@utils/helpers';
import { setTokenCookies, clearTokenCookies } from '@middleware/cookieToken';
import { AuthRequest } from '@typings/index';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(
    req.body.email,
    req.body.password,
    req.body.firstName,
    req.body.lastName
  );
  setTokenCookies(res, result.accessToken, result.refreshToken);
  sendCreated(res, result, 'Registration successful. Please verify your email.');
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(
    req.body.email,
    req.body.password,
    extractIpAddress(req),
    extractUserAgent(req)
  );
  setTokenCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, result, 'Login successful');
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;
  await authService.logout(req.user!.userId, refreshToken);
  clearTokenCookies(res);
  sendSuccess(res, null, 'Logged out successfully');
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.body.refreshToken || req.cookies?.refreshToken;
  if (!token) {
    res.status(400).json({ success: false, message: 'Refresh token required', error: 'Bad Request', timestamp: new Date().toISOString() });
    return;
  }
  const result = await authService.refreshTokens(token);
  setTokenCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, result, 'Token refreshed successfully');
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  await authService.verifyEmail(req.body.token);
  sendSuccess(res, null, 'Email verified successfully');
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.forgotPassword(req.body.email);
  sendSuccess(res, null, 'If the email exists, a reset link has been sent');
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.resetPassword(req.body.token, req.body.password);
  sendSuccess(res, null, 'Password reset successful');
});
