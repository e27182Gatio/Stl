// GBA LDN - enclosure V1, XIAO ESP32-S3 standard, direct-soldered leads
// All dimensions in mm. Set part to "base", "lid" or "assembly".
part = "base";
$fn=48;
W=34; L=76; H=13.5; wall=2; floor=2; R=3.5; lid_t=2.2;
board_w=17.8; board_l=21; board_y=2.4; board_z=4.4;
usb_w=14; cable_w=6.5; screw_pilot=1.65; screw_clear=2.3;
posts=[[4.8,7],[W-4.8,7],[4.8,L-7],[W-4.8,L-7]];
module rounded(w,l,r) { hull() for(x=[r,w-r],y=[r,l-r]) translate([x,y]) circle(r=r); }
module outer(h) {linear_extrude(h) rounded(W,L,R);}
module base(){
 difference(){
  union(){
   difference(){outer(H); translate([wall,wall,floor]) linear_extrude(H-floor+0.2) rounded(W-2*wall,L-2*wall,R-wall);}
   for(p=posts) translate([p[0],p[1],floor-0.1]) cylinder(h=H-floor+0.1,r=2.65);
   // PCB rests on two narrow insulating ledges; use thin tape if needed.
   for(x=[(W-board_w)/2+0.15,(W+board_w)/2-1.55]) translate([x,board_y+2,floor-0.1]) cube([1.4,board_l-4,board_z-floor+0.1]);
   // End stop behind PCB, leaves the center free for wiring.
   for(x=[(W-board_w)/2+0.15,(W+board_w)/2-2.15]) translate([x,board_y+board_l+0.35,floor-0.1]) cube([2,1.5,board_z-floor+1.2]);
  }
  // USB front: U-shaped cutout, accommodates connector shell and plug nose.
  translate([(W-usb_w)/2,-0.1,3.2]) cube([usb_w,wall+0.3,H]);
  // Link cable: rear U-notch, add strain relief to cable before closing.
  translate([(W-cable_w)/2,L-wall-0.2,7]) cube([cable_w,wall+0.4,H]);
  for(p=posts) translate([p[0],p[1],3]) cylinder(h=H-3+0.2,d=screw_pilot);
 }
}
module lid(){
 difference(){
  outer(lid_t);
  for(p=posts) translate([p[0],p[1],-0.1]) cylinder(h=lid_t+0.2,d=screw_clear);
 }
}
if(part=="base") base();
else if(part=="lid") lid();
else {color("#6659ab") base(); translate([0,0,H+9]) color("#9d8eda") lid();}
