import { media } from '../../../cms/core.mjs';
export const onRequestGet = ({params,env}) => media(params.name,env);
