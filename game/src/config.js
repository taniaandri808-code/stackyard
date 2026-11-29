export const COLORS={ink:0x18212a,ground:0x61716b,concrete:0xd7d2c5,wood:0xc77a43,steel:0x9aaab1,warning:0xff9c57,accent:0xc8f05b,sky:0x90bdc5};
export const PARTS={block:{label:'BLOCK',kind:'box',size:[1.2,1.2,1.2],mass:2,color:0xe7b85a},plank:{label:'PLANK',kind:'box',size:[2.8,.35,.7],mass:2.5,color:0xc77a43},sphere:{label:'BALL',kind:'sphere',size:[.9,.9,.9],mass:1.5,color:0x6ee7da},cylinder:{label:'PIPE',kind:'cylinder',size:[.7,1.8,.7],mass:2,color:0x9aaab1},wedge:{label:'WEDGE',kind:'wedge',size:[1.5,1,1.3],mass:2,color:0xe07c52},barrel:{label:'BARREL',kind:'cylinder',size:[.8,1.1,.8],mass:3,color:0xff714f,explosive:true},ball:{label:'WRECKER',kind:'sphere',size:[1.3,1.3,1.3],mass:8,color:0x434d56,tool:true},gust:{label:'GUST',kind:'tool',size:[1,1,1],mass:0,color:0xc8f05b,tool:true}};
export const PHYSICS={gravity:-18,restitution:.05,friction:.8,sleepSpeed:.28,sleepFrames:18};
export const CAMERA={distance:15,height:9,targetY:1.5,near:.1,far:200};
export const GRID=1;
