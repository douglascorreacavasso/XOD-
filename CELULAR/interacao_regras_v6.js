// A física de agarrar do quarto não deve ser aplicada a mundos com outro sistema de coordenadas.
export function permiteManipular({fora=false,servico=false,transicao=false}={}){return !(fora||servico||transicao);}
