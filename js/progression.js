export function createProgress(){
  return {region:0,fragments:0,score:0,inventory:{bread:0},missions:[false,false,false,false,false],lanterns:[false,false,false],tracks:[false,false,false],lambFound:false,bridgeSolved:false,gardenStage:0,delivered:[false,false,false],collectedBread:[],hintSeen:false};
}
export function resetProgress(){return createProgress();}
export function completeMission(progress,index){
  if(progress.missions[index]) return false;
  progress.missions[index]=true;
  progress.fragments=Math.min(5,progress.fragments+1);
  progress.score+=100;
  return true;
}
export function isMissionComplete(progress,index){return Boolean(progress.missions[index]);}
