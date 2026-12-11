// Grid positions [column,row] and routing hints for long links.
const POS={
 job:[0,0],prov:[1,0],eccl:[2,0],song:[3,0],gen:[5,0],
 sir:[1,1],exod:[5,1],
 mark:[4,2],num:[5,2],lev:[6,2],jdt:[8,2],esth:[9,2],jonah:[10,2],
 wis:[2,3],john:[4,3],deut:[5,3],
 "1jn":[4,4],josh:[5,4],ruth:[6,4],tob:[7,4],
 "2jn":[3,5],"3jn":[4,5],judg:[5,5],
 "1sam":[5,6],
 "2sam":[5,7],
 matt:[3,8],luke:[4,8],"1kgs":[5,8],ps:[6,8],
 jas:[2,9],acts:[4,9],"2kgs":[5,9],
 "1thess":[0,10],"1cor":[1,10],col:[2,10],"1tim":[3,10],gal:[4,10],isa:[5,10],
 ezra:[6,10],amos:[7,10],hos:[8,10],mic:[9,10],jer:[10,10],"1chr":[11,10],
 "2thess":[0,11],"2cor":[1,11],eph:[2,11],"2tim":[3,11],rom:[4,11],
 neh:[6,11],hag:[7,11],zeph:[8,11],bar:[9,11],lam:[10,11],"2chr":[11,11],
 phil:[0,12],jude:[1,12],phlm:[2,12],titus:[3,12],"1pet":[4,12],
 "1macc":[6,12],zech:[7,12],dan:[8,12],nah:[9,12],hab:[10,12],heb:[11,12],
 "2pet":[2,13],"2macc":[6,13],mal:[7,13],obad:[9,13],joel:[10,13],ezek:[11,13],
 rev:[8,14]
};
const HINTS={
 "john>rev":{gx:0},
 "lev>ezek":{gx:12,ov:6},"lev>heb":{gx:12,ov:6},"ps>heb":{gx:12,ov:0},"acts>heb":{gx:12,oa:-16,ov:-6},
 "acts>phil":{gx:1},"acts>jude":{gx:2},"col>phlm":{gx:3},"1tim>titus":{gx:4},"acts>1pet":{gx:4},"isa>1pet":{gx:5},
 "dan>rev":{straight:true},"2kgs>hab":{gx:11},"2kgs>joel":{gx:11},"2kgs>ezek":{gx:11}
};
if(typeof module!=='undefined')module.exports={POS,HINTS};
