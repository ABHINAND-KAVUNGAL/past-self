import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { getDecisionByIdForUser } from '@/lib/db/mapper';
import { analyzeDecision } from '@/lib/reasoning';
export const dynamic = 'force-dynamic';
export async function GET(_req:Request,{params}:{params:{id:string}}) {
 const headers={'Cache-Control':'private, no-store'};
 const user=getCurrentUser();
 if(!user) return NextResponse.json({error:'Unauthenticated'},{status:401,headers});
 const d=getDecisionByIdForUser(params.id,user.id);
 if(!d) return NextResponse.json({error:'Not found'},{status:404,headers});
 return NextResponse.json(analyzeDecision(d),{headers});
}
