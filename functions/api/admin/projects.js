import { adminData } from '../../../cms/core.mjs';
export const onRequest = ({request,env}) => adminData(request,env);
