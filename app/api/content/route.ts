import {entries} from '../../server';
export async function GET(){return Response.json(await entries(),{headers:{'Cache-Control':'no-store'}});}
