import { Card, Image, Heading, CardBody } from "@chakra-ui/react";
import { Game } from "../hooks/useGames";

interface GameProps {
  game: Game;
}

const GameCard = ({ game }: GameProps) => {
  return (
    <Card borderRadius={10} overflow={"hidden"} padding={"10px"}>
      <CardBody>
        <Image src={game.background_image} />
        <Heading fontSize={"2xl"}>{game.name}</Heading>
      </CardBody>
    </Card>
  );
};
export default GameCard;
