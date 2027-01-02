export const BOARD_PREFIXES:Record<string,string[]>={
 free:['이야기해용','함께해용'],question:['궁금해용','해결됐어용'],info:['알려드려용'],
 music:[''],lost:['찾아가용','찾아용','찾았어용'],notice:['공지해용'],council:['알려드려용'],report:['활동했어용'],
};

export function canWriteBoard(board: string, level: number): boolean {
 if (!Object.hasOwn(BOARD_PREFIXES, board)) return false;
 if (board === 'notice' || board === 'council') return level >= 4;
 if (board === 'report') return level >= 3;
 return level >= 1;
}
